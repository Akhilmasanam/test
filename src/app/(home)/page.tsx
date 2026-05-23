import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ExecutiveDashboard from "./dashboard";


async function getDashboardData(token: string) {
  const baseUrl = "https://bnpapp.traxion.in";

  const taskRes = await fetch(`${baseUrl}/web/dashboard/executive/tasks`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const tasks = await taskRes.json();

  const details = await Promise.all(
    tasks.map(async (task: any) => {
      const res = await fetch(
        `${baseUrl}/web/dashboard/executive/taskdetails/${encodeURIComponent(task.FullPath)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const detail = await res.json();

      return {
        ...detail,
        TaskName: task.TaskName,
        Icon: `${baseUrl}${task.Icon}`,
        TaskId: task.TaskId,
      };
    })
  );

  return details;
}

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    redirect("/auth/sign-in");
  }

  const data = await getDashboardData(token);

  return <ExecutiveDashboard data={data} />;
}
