"use client";

import React, { useState } from "react";
import { TaskCalendar } from "@/components/tasks/task-calendar";
import { TaskModal } from "@/components/tasks/task-modal";

export function TaskCalendarWrapper({ tasks, clients }: { tasks: any[]; clients: any[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [prefilledDate, setPrefilledDate] = useState<string | undefined>(undefined);

  const handleDateClick = (dateStr: string) => {
    setSelectedTask(null);
    setPrefilledDate(dateStr);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: any) => {
    setSelectedTask(task);
    setPrefilledDate(undefined);
    setIsModalOpen(true);
  };

  return (
    <>
      <TaskCalendar
        tasks={tasks}
        onDateClick={handleDateClick}
        onEditTask={handleEditTask}
      />

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTask(null);
          setPrefilledDate(undefined);
        }}
        clients={clients}
        initialDate={prefilledDate}
        task={selectedTask}
      />
    </>
  );
}
