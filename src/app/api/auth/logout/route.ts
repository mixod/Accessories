import { getSession } from "@/lib/auth";
import { success } from "@/lib/http";

export async function POST() {
  const session = await getSession();
  session.destroy();
  return success({ message: "Signed out." });
}
