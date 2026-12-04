import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

const PRIMARY_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'dev.ma.mohamad@gmail.com').toLowerCase();

export async function getOrCreateUser(uid: string, email: string, fullName?: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const isInitialAdmin = normalizedEmail === PRIMARY_ADMIN_EMAIL;

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing.length > 0) {
      const current = existing[0];
      const nextRole = isInitialAdmin ? 'admin' : current.role;
      const result = await db
        .update(users)
        .set({
          email: normalizedEmail,
          role: nextRole,
          ...(fullName && !current.fullName ? { fullName } : {}),
        })
        .where(eq(users.uid, uid))
        .returning();
      return result[0];
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        fullName: fullName || normalizedEmail.split('@')[0],
        role: isInitialAdmin ? 'admin' : 'customer',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          ...(isInitialAdmin ? { role: 'admin' } : {}),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Unable to verify user profile.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('Database user fetch failed:', error);
    throw new Error('Unable to load user profile.', { cause: error });
  }
}
