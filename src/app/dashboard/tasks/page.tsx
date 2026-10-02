export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React from "react";
import { getTasks } from "@/lib/actions/tasks";
import { getClients } from "@/lib/actions/clients";
import { TaskList } from "@/components/tasks/task-list";
import { TasksPageHeader } from "@/components/tasks/tasks-page-header";
import { TaskCalendarWrapper } from "@/components/tasks/task-calendar-wrapper";



export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; view?: string }>;
}) {
  const params = await searchParams;
  const filter = (params.filter as any) || "INCOMPLETE";
  const view = params.view || "list";

  const [tasksRes, clientsRes] = await Promise.all([
    getTasks(view === "calendar" ? "ALL" : filter),
    getClients(),
  ]);

  const tasks = tasksRes.data || [];
  const clients = clientsRes.data || [];

  return (
    <div className="space-y-6">
      <TasksPageHeader filter={filter} view={view} clients={clients} totalCount={tasks.length} />

      {view === "calendar" ? (
        <TaskCalendarWrapper tasks={tasks} clients={clients} />
      ) : (
        <TaskList tasks={tasks} />
      )}
    </div>
  );
}
