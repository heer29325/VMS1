import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();

async function main() {
  // Create admin role
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: 'ADMIN', description: 'System Administrator' }
  });

  // Create admin user
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@vms.com' },
    update: {},
    create: {
      email: 'admin@vms.com',
      password_hash: hashedPassword,
      full_name: 'Admin User',
      mobile: '1234567890',
      is_active: true
    }
  });

  // Assign admin role
  await prisma.userRole.upsert({
    where: {
      user_id_role_id: { user_id: adminUser.id, role_id: adminRole.id }
    },
    update: {},
    create: { user_id: adminUser.id, role_id: adminRole.id }
  });

  console.log('âœ… Admin user created: admin@vms.com / Admin@123');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());