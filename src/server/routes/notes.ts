import { and, desc, eq } from 'drizzle-orm';
import { Router, type Response } from 'express';
import { db } from '../../db/index.ts';
import {
  personalNotes,
  savedSchools,
  schoolProsCons,
  schools,
} from '../../db/schema.ts';
import {
  formatZodError,
  noteUpsertSchema,
  positiveIdSchema,
} from '../../utils/validation.ts';
import { requireAuth, type AuthRequest } from '../middleware.ts';

export const notesRouter = Router();

notesRouter.use(requireAuth);

notesRouter.get('/notes', async (req: AuthRequest, res: Response) => {
  const userId = req.authUser?.id;
  if (!userId) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  try {
    const rows = await db
      .select({
        savedId: savedSchools.id,
        savedAt: savedSchools.createdAt,
        schoolId: schools.id,
        slug: schools.slug,
        name: schools.name,
        imageUrl: schools.imageUrl,
        city: schools.city,
        province: schools.province,
        region: schools.region,
        educationLevel: schools.educationLevel,
        schoolType: schools.schoolType,
        noteId: personalNotes.id,
        noteContent: personalNotes.content,
        noteCreatedAt: personalNotes.createdAt,
        noteUpdatedAt: personalNotes.updatedAt,
        pros: schoolProsCons.pros,
        cons: schoolProsCons.cons,
        limitations: schoolProsCons.limitations,
        prosConsGeneratedAt: schoolProsCons.generatedAt,
      })
      .from(savedSchools)
      .innerJoin(schools, eq(savedSchools.schoolId, schools.id))
      .leftJoin(
        personalNotes,
        and(
          eq(personalNotes.schoolId, schools.id),
          eq(personalNotes.userId, userId),
        ),
      )
      .leftJoin(schoolProsCons, eq(schoolProsCons.schoolId, schools.id))
      .where(eq(savedSchools.userId, userId))
      .orderBy(desc(savedSchools.createdAt));

    res.json({
      items: rows.map((row) => ({
        schoolId: row.schoolId,
        slug: row.slug,
        name: row.name,
        imageUrl: row.imageUrl,
        city: row.city,
        province: row.province,
        region: row.region,
        educationLevel: row.educationLevel,
        schoolType: row.schoolType,
        savedAt: row.savedAt,
        note: row.noteId
          ? {
              id: row.noteId,
              content: row.noteContent ?? '',
              createdAt: row.noteCreatedAt,
              updatedAt: row.noteUpdatedAt,
            }
          : null,
        prosCons: row.pros
          ? {
              pros: row.pros,
              cons: row.cons ?? [],
              limitations: row.limitations ?? '',
              generatedAt: row.prosConsGeneratedAt,
            }
          : null,
      })),
    });
  } catch (error) {
    console.error('Failed to load notes workspace:', error);
    res.status(500).json({ error: 'Unable to load your saved schools right now.' });
  }
});

notesRouter.put('/notes/:schoolId', async (req: AuthRequest, res: Response) => {
  const idParsed = positiveIdSchema.safeParse(req.params.schoolId);
  if (!idParsed.success) {
    res.status(400).json({ error: 'Invalid school ID.' });
    return;
  }

  const bodyParsed = noteUpsertSchema.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: formatZodError(bodyParsed.error) });
    return;
  }

  const userId = req.authUser?.id;
  if (!userId) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const schoolId = idParsed.data;
  const { content } = bodyParsed.data;

  try {
    const saved = await db
      .select({ id: savedSchools.id })
      .from(savedSchools)
      .where(
        and(
          eq(savedSchools.userId, userId),
          eq(savedSchools.schoolId, schoolId),
        ),
      )
      .limit(1);

    if (saved.length === 0) {
      res
        .status(404)
        .json({ error: 'Save this school before adding personal notes.' });
      return;
    }

    const now = new Date();
    const [savedNote] = await db
      .insert(personalNotes)
      .values({
        userId,
        schoolId,
        content,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [personalNotes.userId, personalNotes.schoolId],
        set: {
          content,
          updatedAt: now,
        },
      })
      .returning({
        id: personalNotes.id,
        content: personalNotes.content,
        createdAt: personalNotes.createdAt,
        updatedAt: personalNotes.updatedAt,
      });

    res.json({ note: savedNote });
  } catch (error) {
    console.error('Failed to save personal note:', error);
    res.status(500).json({ error: 'Unable to save note right now.' });
  }
});

notesRouter.delete(
  '/notes/:schoolId',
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
        .delete(personalNotes)
        .where(
          and(
            eq(personalNotes.userId, userId),
            eq(personalNotes.schoolId, schoolId),
          ),
        );

      res.json({ ok: true, schoolId });
    } catch (error) {
      console.error('Failed to delete personal note:', error);
      res.status(500).json({ error: 'Unable to delete note right now.' });
    }
  },
);
