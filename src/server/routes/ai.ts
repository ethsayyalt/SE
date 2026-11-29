import { eq } from 'drizzle-orm';
import { Router, type Response } from 'express';
import { db } from '../../db/index.ts';
import {
  schoolFees,
  schoolPrograms,
  schoolProsCons,
  schools,
  schoolSources,
} from '../../db/schema.ts';
import {
  buildSchoolFactsSignature,
  type PromptSchoolRecord,
} from '../../utils/aiFormatting.ts';
import {
  compareSchoolsSchema,
  formatZodError,
  positiveIdSchema,
  prosConsRequestSchema,
} from '../../utils/validation.ts';
import {
  AiServiceError,
  compareSchoolsWithAi,
  generateSchoolProsConsWithAi,
} from '../ai.ts';
import { requireAuth, type AuthRequest } from '../middleware.ts';

export const aiRouter = Router();

aiRouter.use(requireAuth);

async function loadPromptSchoolRecord(
  schoolId: number,
): Promise<(PromptSchoolRecord & { imageUrl: string | null }) | null> {
  const [school] = await db
    .select()
    .from(schools)
    .where(eq(schools.id, schoolId))
    .limit(1);

  if (!school) {
    return null;
  }

  const [programs, fees, sources] = await Promise.all([
    db
      .select({
        programName: schoolPrograms.programName,
        educationLevel: schoolPrograms.educationLevel,
        programType: schoolPrograms.programType,
      })
      .from(schoolPrograms)
      .where(eq(schoolPrograms.schoolId, schoolId)),
    db
      .select({
        feeType: schoolFees.feeType,
        amountMin: schoolFees.amountMin,
        amountMax: schoolFees.amountMax,
        isExact: schoolFees.isExact,
        academicYear: schoolFees.academicYear,
        scholarshipInfo: schoolFees.scholarshipInfo,
      })
      .from(schoolFees)
      .where(eq(schoolFees.schoolId, schoolId)),
    db
      .select({ id: schoolSources.id })
      .from(schoolSources)
      .where(eq(schoolSources.schoolId, schoolId)),
  ]);

  return {
    id: school.id,
    slug: school.slug,
    name: school.name,
    description: school.description,
    schoolType: school.schoolType,
    educationLevel: school.educationLevel,
    imageUrl: school.imageUrl,
    address: school.address,
    barangay: school.barangay,
    city: school.city,
    province: school.province,
    region: school.region,
    website: school.website,
    programs,
    fees,
    sourcesCount: sources.length,
  };
}

aiRouter.post(
  '/ai/pros-cons/:schoolId',
  async (req: AuthRequest, res: Response) => {
    const idParsed = positiveIdSchema.safeParse(req.params.schoolId);
    if (!idParsed.success) {
      res.status(400).json({ error: 'Invalid school ID.' });
      return;
    }

    const bodyParsed = prosConsRequestSchema.safeParse(req.body ?? {});
    if (!bodyParsed.success) {
      res.status(400).json({ error: formatZodError(bodyParsed.error) });
      return;
    }

    const schoolId = idParsed.data;
    const { refresh } = bodyParsed.data;

    try {
      const schoolRecord = await loadPromptSchoolRecord(schoolId);
      if (!schoolRecord) {
        res.status(404).json({ error: 'School not found.' });
        return;
      }

      const sourceVersion = buildSchoolFactsSignature(schoolRecord);

      if (!refresh) {
        const [cached] = await db
          .select()
          .from(schoolProsCons)
          .where(eq(schoolProsCons.schoolId, schoolId))
          .limit(1);

        if (cached && cached.sourceVersion === sourceVersion) {
          res.json({
            prosCons: {
              pros: cached.pros,
              cons: cached.cons,
              limitations: cached.limitations,
              generatedAt: cached.generatedAt,
            },
            cached: true,
          });
          return;
        }
      }

      const generated = await generateSchoolProsConsWithAi(schoolRecord);
      const now = new Date();

      const [saved] = await db
        .insert(schoolProsCons)
        .values({
          schoolId,
          pros: generated.pros,
          cons: generated.cons,
          limitations: generated.limitations,
          generatedAt: now,
          sourceVersion,
        })
        .onConflictDoUpdate({
          target: schoolProsCons.schoolId,
          set: {
            pros: generated.pros,
            cons: generated.cons,
            limitations: generated.limitations,
            generatedAt: now,
            sourceVersion,
          },
        })
        .returning({
          pros: schoolProsCons.pros,
          cons: schoolProsCons.cons,
          limitations: schoolProsCons.limitations,
          generatedAt: schoolProsCons.generatedAt,
        });

      res.json({
        prosCons: saved,
        cached: false,
      });
    } catch (error) {
      if (error instanceof AiServiceError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }
      console.error('Failed to generate AI pros/cons:', error);
      res
        .status(500)
        .json({ error: 'Unable to generate AI observations right now.' });
    }
  },
);

aiRouter.post('/ai/compare', async (req: AuthRequest, res: Response) => {
  const parsed = compareSchoolsSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  const { schoolAId, schoolBId, focus } = parsed.data;

  try {
    const [schoolA, schoolB] = await Promise.all([
      loadPromptSchoolRecord(schoolAId),
      loadPromptSchoolRecord(schoolBId),
    ]);

    if (!schoolA || !schoolB) {
      res.status(404).json({ error: 'One or both selected schools were not found.' });
      return;
    }

    const comparison = await compareSchoolsWithAi({
      schoolA,
      schoolB,
      focus,
    });

    res.json({
      comparison: {
        schoolA: {
          id: schoolA.id,
          name: schoolA.name,
          imageUrl: schoolA.imageUrl,
          city: schoolA.city,
          province: schoolA.province,
          schoolType: schoolA.schoolType,
          educationLevel: schoolA.educationLevel,
        },
        schoolB: {
          id: schoolB.id,
          name: schoolB.name,
          imageUrl: schoolB.imageUrl,
          city: schoolB.city,
          province: schoolB.province,
          schoolType: schoolB.schoolType,
          educationLevel: schoolB.educationLevel,
        },
        focus,
        ...comparison,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    if (error instanceof AiServiceError) {
      res.status(error.statusCode).json({ error: error.message });
      return;
    }
    console.error('Failed to compare schools with AI:', error);
    res.status(500).json({ error: 'Unable to compare these schools right now.' });
  }
});
