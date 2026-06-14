import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import ProfileEditor from "@/components/ProfileEditor";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true },
  });

  return <ProfileEditor initial={user} />;
}
