import { and, asc, eq, exists, ilike, inArray, or, type SQL } from 'drizzle-orm';
import { Router, type Response } from 'express';
import { db } from '../../db/index.ts';
import {
  savedSchools,
  schoolFees,
  schoolPrograms,
  schools,
  schoolSources,
} from '../../db/schema.ts';
import { ensureSchoolsSeeded } from '../../db/seed.ts';
import {
  formatZodError,
  positiveIdSchema,
  schoolQuerySchema,
} from '../../utils/validation.ts';
import { requireAuth, type AuthRequest } from '../middleware.ts';

export const schoolsRouter = Router();

schoolsRouter.use(requireAuth);

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

schoolsRouter.get('/schools', async (req: AuthRequest, res: Response) => {
  const parsed = schoolQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  const userId = req.authUser?.id;
  if (!userId) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const filters = parsed.data;

  try {
    await ensureSchoolsSeeded();

    const conditions: SQL[] = [];

    if (filters.search) {
      const pattern = `%${escapeLikePattern(filters.search)}%`;
      const searchCond = or(
        ilike(schools.name, pattern),
        ilike(schools.region, pattern),
        ilike(schools.province, pattern),
        ilike(schools.city, pattern),
        exists(
          db
            .select({ id: schoolPrograms.id })
            .from(schoolPrograms)
            .where(
              and(
                eq(schoolPrograms.schoolId, schools.id),
                ilike(schoolPrograms.programName, pattern),
              ),
            ),
        ),
      );
      if (searchCond) conditions.push(searchCond);
    }

    if (filters.educationLevel === 'shs') {
      const levelCond = or(
        eq(schools.educationLevel, 'shs'),
        eq(schools.educationLevel, 'both'),
      );
      if (levelCond) conditions.push(levelCond);
    } else if (filters.educationLevel === 'college') {
      const levelCond = or(
        eq(schools.educationLevel, 'college'),
        eq(schools.educationLevel, 'both'),
      );
      if (levelCond) conditions.push(levelCond);
    }

    if (filters.schoolType !== 'all') {
      conditions.push(eq(schools.schoolType, filters.schoolType));
    }

    if (filters.region) {
      conditions.push(eq(schools.region, filters.region));
    }
    if (filters.province) {
      conditions.push(eq(schools.province, filters.province));
    }
    if (filters.city) {
      conditions.push(eq(schools.city, filters.city));
    }

    if (filters.strand) {
      const strandPattern = `%${escapeLikePattern(filters.strand)}%`;
      conditions.push(
        exists(
          db
            .select({ id: schoolPrograms.id })
            .from(schoolPrograms)
            .where(
              and(
                eq(schoolPrograms.schoolId, schools.id),
                eq(schoolPrograms.educationLevel, 'shs'),
                or(
                  ilike(schoolPrograms.programType, strandPattern),
                  ilike(schoolPrograms.programName, strandPattern),
                ),
              ),
            ),
        ),
      );
    }

    if (filters.program) {
      const progPattern = `%${escapeLikePattern(filters.program)}%`;
      conditions.push(
        exists(
          db
            .select({ id: schoolPrograms.id })
            .from(schoolPrograms)
            .where(
              and(
                eq(schoolPrograms.schoolId, schools.id),
                eq(schoolPrograms.educationLevel, 'college'),
                or(
                  ilike(schoolPrograms.programName, progPattern),
                  ilike(schoolPrograms.programType, progPattern),
                ),
              ),
            ),
        ),
      );
    }

    if (filters.tuitionAvailability === 'has_records') {
      conditions.push(
        exists(
          db
            .select({ id: schoolFees.id })
            .from(schoolFees)
            .where(eq(schoolFees.schoolId, schools.id)),
        ),
      );
    } else if (filters.tuitionAvailability === 'exact') {
      conditions.push(
        exists(
          db
            .select({ id: schoolFees.id })
            .from(schoolFees)
            .where(
              and(
                eq(schoolFees.schoolId, schools.id),
                eq(schoolFees.isExact, true),
              ),
            ),
        ),
      );
    } else if (filters.tuitionAvailability === 'estimated') {
      conditions.push(
        exists(
          db
            .select({ id: schoolFees.id })
            .from(schoolFees)
            .where(
              and(
                eq(schoolFees.schoolId, schools.id),
                eq(schoolFees.isExact, false),
              ),
            ),
        ),
      );
    } else if (filters.tuitionAvailability === 'free') {
      conditions.push(
        exists(
          db
            .select({ id: schoolFees.id })
            .from(schoolFees)
            .where(
              and(
                eq(schoolFees.schoolId, schools.id),
                eq(schoolFees.isExact, true),
                eq(schoolFees.amountMin, 0),
              ),
            ),
        ),
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const matchedSchools = await db
      .select({
        id: schools.id,
        slug: schools.slug,
        name: schools.name,
        description: schools.description,
        schoolType: schools.schoolType,
        educationLevel: schools.educationLevel,
        imageUrl: schools.imageUrl,
        city: schools.city,
        province: schools.province,
        region: schools.region,
      })
      .from(schools)
      .where(whereClause)
      .orderBy(asc(schools.name));

    const matchedIds = matchedSchools.map((s) => s.id);

    const [feesRows, savedRows, allLocationRows, allProgramRows] =
      await Promise.all([
        matchedIds.length > 0
          ? db
              .select({
                schoolId: schoolFees.schoolId,
                feeType: schoolFees.feeType,
                amountMin: schoolFees.amountMin,
                amountMax: schoolFees.amountMax,
                isExact: schoolFees.isExact,
                academicYear: schoolFees.academicYear,
              })
              .from(schoolFees)
              .where(inArray(schoolFees.schoolId, matchedIds))
          : Promise.resolve([]),
        matchedIds.length > 0
          ? db
              .select({ schoolId: savedSchools.schoolId })
              .from(savedSchools)
              .where(
                and(
                  eq(savedSchools.userId, userId),
                  inArray(savedSchools.schoolId, matchedIds),
                ),
              )
          : Promise.resolve([]),
        db
          .select({
            region: schools.region,
            province: schools.province,
            city: schools.city,
          })
          .from(schools),
        db
          .select({
            educationLevel: schoolPrograms.educationLevel,
            programType: schoolPrograms.programType,
          })
          .from(schoolPrograms),
      ]);

    const feeBySchool = new Map<
      number,
      {
        feeType: string;
        amountMin: number | null;
        amountMax: number | null;
        isExact: boolean;
        academicYear: string;
      }
    >();
    for (const fee of feesRows) {
      if (!feeBySchool.has(fee.schoolId)) {
        feeBySchool.set(fee.schoolId, {
          feeType: fee.feeType,
          amountMin: fee.amountMin,
          amountMax: fee.amountMax,
          isExact: fee.isExact,
          academicYear: fee.academicYear,
        });
      }
    }

    const savedSet = new Set(savedRows.map((r) => r.schoolId));

    const regions = Array.from(
      new Set(allLocationRows.map((l) => l.region)),
    ).sort();
    const provinces = Array.from(
      new Set(
        allLocationRows
          .filter((l) => !filters.region || l.region === filters.region)
          .map((l) => l.province),
      ),
    ).sort();
    const cities = Array.from(
      new Set(
        allLocationRows
          .filter(
            (l) =>
              (!filters.region || l.region === filters.region) &&
              (!filters.province || l.province === filters.province),
          )
          .map((l) => l.city),
      ),
    ).sort();

    const strands = Array.from(
      new Set(
        allProgramRows
          .filter((p) => p.educationLevel === 'shs')
          .map((p) => p.programType),
      ),
    ).sort();

    const collegeFields = Array.from(
      new Set(
        allProgramRows
          .filter((p) => p.educationLevel === 'college')
          .map((p) => p.programType),
      ),
    ).sort();

    res.json({
      schools: matchedSchools.map((s) => ({
        ...s,
        primaryFee: feeBySchool.get(s.id) ?? null,
        isSaved: savedSet.has(s.id),
      })),
      total: matchedSchools.length,
      filterOptions: {
        regions,
        provinces,
        cities,
        strands,
        collegeFields,
      },
    });
  } catch (error) {
    console.error('Failed to list schools:', error);
    res.status(500).json({ error: 'Unable to load schools right now.' });
  }
});

schoolsRouter.get('/schools/:id', async (req: AuthRequest, res: Response) => {
  const idParsed = positiveIdSchema.safeParse(req.params.id);
  if (!idParsed.success) {
    res.status(400).json({ error: 'Invalid school ID.' });
    return;
  }

  const userId = req.authUser?.id;
  if (!userId) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const schoolId = idParsed.data;

  try {
    await ensureSchoolsSeeded();

    const schoolRows = await db
      .select()
      .from(schools)
      .where(eq(schools.id, schoolId))
      .limit(1);

    if (schoolRows.length === 0) {
      res.status(404).json({ error: 'School not found.' });
      return;
    }

    const school = schoolRows[0];

    const [programs, feesWithSources, sources, savedRows] = await Promise.all([
      db
        .select({
          id: schoolPrograms.id,
          programName: schoolPrograms.programName,
          educationLevel: schoolPrograms.educationLevel,
          programType: schoolPrograms.programType,
        })
        .from(schoolPrograms)
        .where(eq(schoolPrograms.schoolId, schoolId))
        .orderBy(asc(schoolPrograms.educationLevel), asc(schoolPrograms.programName)),
      db
        .select({
          id: schoolFees.id,
          feeType: schoolFees.feeType,
          amountMin: schoolFees.amountMin,
          amountMax: schoolFees.amountMax,
          isExact: schoolFees.isExact,
          academicYear: schoolFees.academicYear,
          scholarshipInfo: schoolFees.scholarshipInfo,
          verifiedAt: schoolFees.verifiedAt,
          sourceUrl: schoolSources.sourceUrl,
          sourceType: schoolSources.sourceType,
          verificationStatus: schoolSources.verificationStatus,
        })
        .from(schoolFees)
        .leftJoin(schoolSources, eq(schoolFees.sourceId, schoolSources.id))
        .where(eq(schoolFees.schoolId, schoolId)),
      db
        .select({
          id: schoolSources.id,
          sourceUrl: schoolSources.sourceUrl,
          sourceType: schoolSources.sourceType,
          verificationStatus: schoolSources.verificationStatus,
          lastCheckedAt: schoolSources.lastCheckedAt,
        })
        .from(schoolSources)
        .where(eq(schoolSources.schoolId, schoolId)),
      db
        .select({ id: savedSchools.id })
        .from(savedSchools)
        .where(
          and(
            eq(savedSchools.userId, userId),
            eq(savedSchools.schoolId, schoolId),
          ),
        )
        .limit(1),
    ]);

    res.json({
      school: {
        id: school.id,
        slug: school.slug,
        name: school.name,
        description: school.description,
        schoolType: school.schoolType,
        educationLevel: school.educationLevel,
        imageUrl: school.imageUrl,
        campusImageUrl: school.campusImageUrl,
        address: school.address,
        barangay: school.barangay,
        city: school.city,
        province: school.province,
        region: school.region,
        website: school.website,
        contactNumber: school.contactNumber,
        contactEmail: school.contactEmail,
        socialLinks: school.socialLinks ?? {},
        isSaved: savedRows.length > 0,
        programs,
        fees: feesWithSources,
        sources,
      },
    });
  } catch (error) {
    console.error('Failed to fetch school details:', error);
    res.status(500).json({ error: 'Unable to load school details right now.' });
  }
});

schoolsRouter.post(
  '/saved-schools/:schoolId',
  async (req: AuthRequest, res: Response) => {
    const idParsed = positiveIdSchema.safeParse(req.params.schoolId);
    if (!idParsed.success) {
      res.status(400).json({ error: 'Invalid school ID.' });
      return;
    }

    const userId = req.authUser?.id;
    if (!userId) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const schoolId = idParsed.data;

    try {
      const existingSchool = await db
        .select({ id: schools.id })
        .from(schools)
        .where(eq(schools.id, schoolId))
        .limit(1);

      if (existingSchool.length === 0) {
        res.status(404).json({ error: 'School not found.' });
        return;
      }

      await db
        .insert(savedSchools)
        .values({
          userId,
          schoolId,
        })
        .onConflictDoNothing({
          target: [savedSchools.userId, savedSchools.schoolId],
        });

      res.status(201).json({ saved: true, schoolId });
    } catch (error) {
      console.error('Failed to save school:', error);
      res.status(500).json({ error: 'Unable to save school right now.' });
    }
  },
);

schoolsRouter.delete(
  '/saved-schools/:schoolId',
  async (req: AuthRequest, res: Response) => {
    const idParsed = positiveIdSchema.safeParse(req.params.schoolId);
    if (!idParsed.success) {
      res.status(400).json({ error: 'Invalid school ID.' });
      return;
    }

    const userId = req.authUser?.id;
    if (!userId) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const schoolId = idParsed.data;

    try {
      await db
        .delete(savedSchools)
        .where(
          and(
            eq(savedSchools.userId, userId),
            eq(savedSchools.schoolId, schoolId),
          ),
        );

      res.json({ saved: false, schoolId });
    } catch (error) {
      console.error('Failed to remove saved school:', error);
      res.status(500).json({ error: 'Unable to remove saved school right now.' });
    }
  },
);
