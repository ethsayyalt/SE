import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    username: text('username').notNull(),
    usernameLower: text('username_lower').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('users_username_lower_idx').on(table.usernameLower)],
);

export const sessions = pgTable(
  'sessions',
  {
    id: serial('id').primaryKey(),
    tokenHash: text('token_hash').notNull().unique(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('sessions_user_id_idx').on(table.userId),
    index('sessions_expires_at_idx').on(table.expiresAt),
  ],
);

export const userPreferences = pgTable('user_preferences', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  theme: text('theme').notNull().default('light'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export interface SocialLinks {
  facebook?: string;
  x?: string;
  instagram?: string;
  youtube?: string;
}

export const schools = pgTable(
  'schools',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    schoolType: text('school_type').notNull(), // 'public' | 'private'
    educationLevel: text('education_level').notNull(), // 'shs' | 'college' | 'both'
    imageUrl: text('image_url'),
    campusImageUrl: text('campus_image_url'),
    address: text('address').notNull(),
    barangay: text('barangay'),
    city: text('city').notNull(),
    province: text('province').notNull(),
    region: text('region').notNull(),
    website: text('website'),
    contactNumber: text('contact_number'),
    contactEmail: text('contact_email'),
    socialLinks: jsonb('social_links').$type<SocialLinks>(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('schools_region_idx').on(table.region),
    index('schools_province_idx').on(table.province),
    index('schools_city_idx').on(table.city),
    index('schools_education_level_idx').on(table.educationLevel),
    index('schools_school_type_idx').on(table.schoolType),
  ],
);

export const schoolPrograms = pgTable(
  'school_programs',
  {
    id: serial('id').primaryKey(),
    schoolId: integer('school_id')
      .notNull()
      .references(() => schools.id, { onDelete: 'cascade' }),
    programName: text('program_name').notNull(),
    educationLevel: text('education_level').notNull(), // 'shs' | 'college'
    programType: text('program_type').notNull(), // e.g., 'STEM', 'ABM', 'Bachelor Degree'
  },
  (table) => [index('school_programs_school_id_idx').on(table.schoolId)],
);

export const schoolSources = pgTable(
  'school_sources',
  {
    id: serial('id').primaryKey(),
    schoolId: integer('school_id')
      .notNull()
      .references(() => schools.id, { onDelete: 'cascade' }),
    sourceUrl: text('source_url').notNull(),
    sourceType: text('source_type').notNull(), // 'official_website' | 'ched' | 'deped' | 'publication'
    verificationStatus: text('verification_status').notNull().default('verified'),
    lastCheckedAt: timestamp('last_checked_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('school_sources_school_id_idx').on(table.schoolId)],
);

export const schoolFees = pgTable(
  'school_fees',
  {
    id: serial('id').primaryKey(),
    schoolId: integer('school_id')
      .notNull()
      .references(() => schools.id, { onDelete: 'cascade' }),
    feeType: text('fee_type').notNull(), // 'tuition' | 'miscellaneous' | 'full_year_estimate'
    amountMin: integer('amount_min'),
    amountMax: integer('amount_max'),
    isExact: boolean('is_exact').notNull().default(false),
    academicYear: text('academic_year').notNull(),
    scholarshipInfo: text('scholarship_info'),
    sourceId: integer('source_id').references(() => schoolSources.id, {
      onDelete: 'set null',
    }),
    verifiedAt: timestamp('verified_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('school_fees_school_id_idx').on(table.schoolId)],
);

export const savedSchools = pgTable(
  'saved_schools',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    schoolId: integer('school_id')
      .notNull()
      .references(() => schools.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('saved_schools_user_school_idx').on(table.userId, table.schoolId),
    index('saved_schools_user_id_idx').on(table.userId),
  ],
);

export const personalNotes = pgTable(
  'personal_notes',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    schoolId: integer('school_id')
      .notNull()
      .references(() => schools.id, { onDelete: 'cascade' }),
    content: text('content').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('personal_notes_user_school_idx').on(table.userId, table.schoolId),
    index('personal_notes_user_id_idx').on(table.userId),
  ],
);

export const schoolProsCons = pgTable('school_pros_cons', {
  id: serial('id').primaryKey(),
  schoolId: integer('school_id')
    .notNull()
    .unique()
    .references(() => schools.id, { onDelete: 'cascade' }),
  pros: jsonb('pros').$type<string[]>().notNull(),
  cons: jsonb('cons').$type<string[]>().notNull(),
  limitations: text('limitations').notNull(),
  generatedAt: timestamp('generated_at', { withTimezone: true }).defaultNow().notNull(),
  sourceVersion: text('source_version').notNull(),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  sessions: many(sessions),
  preferences: one(userPreferences, {
    fields: [users.id],
    references: [userPreferences.userId],
  }),
  savedSchools: many(savedSchools),
  personalNotes: many(personalNotes),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, {
    fields: [userPreferences.userId],
    references: [users.id],
  }),
}));

export const schoolsRelations = relations(schools, ({ many, one }) => ({
  programs: many(schoolPrograms),
  fees: many(schoolFees),
  sources: many(schoolSources),
  savedBy: many(savedSchools),
  notes: many(personalNotes),
  prosCons: one(schoolProsCons, {
    fields: [schools.id],
    references: [schoolProsCons.schoolId],
  }),
}));

export const schoolProgramsRelations = relations(schoolPrograms, ({ one }) => ({
  school: one(schools, {
    fields: [schoolPrograms.schoolId],
    references: [schools.id],
  }),
}));

export const schoolSourcesRelations = relations(schoolSources, ({ one, many }) => ({
  school: one(schools, {
    fields: [schoolSources.schoolId],
    references: [schools.id],
  }),
  fees: many(schoolFees),
}));

export const schoolFeesRelations = relations(schoolFees, ({ one }) => ({
  school: one(schools, {
    fields: [schoolFees.schoolId],
    references: [schools.id],
  }),
  source: one(schoolSources, {
    fields: [schoolFees.sourceId],
    references: [schoolSources.id],
  }),
}));

export const savedSchoolsRelations = relations(savedSchools, ({ one }) => ({
  user: one(users, {
    fields: [savedSchools.userId],
    references: [users.id],
  }),
  school: one(schools, {
    fields: [savedSchools.schoolId],
    references: [schools.id],
  }),
}));

export const personalNotesRelations = relations(personalNotes, ({ one }) => ({
  user: one(users, {
    fields: [personalNotes.userId],
    references: [users.id],
  }),
  school: one(schools, {
    fields: [personalNotes.schoolId],
    references: [schools.id],
  }),
}));

export const schoolProsConsRelations = relations(schoolProsCons, ({ one }) => ({
  school: one(schools, {
    fields: [schoolProsCons.schoolId],
    references: [schools.id],
  }),
}));
