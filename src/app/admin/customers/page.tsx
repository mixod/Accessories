import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    select: { id: true, name: true, email: true, createdAt: true, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
  });
  return <><h2>Customer management</h2><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Orders</th><th>Joined</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id}><td>{customer.name}</td><td>{customer.email}</td><td>{customer._count.orders}</td><td>{customer.createdAt.toLocaleDateString()}</td></tr>)}</tbody></table></div>{!customers.length && <p className="muted">No customers have registered yet.</p>}</>;
}
