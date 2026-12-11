import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Page } from "@/components/layout/page";
import { useNexus } from "@/stores/nexus";

const STATUSES = ["Черновик", "В работе", "Сдан"];

export function FreelancePage() {
  const projects = useNexus((state) => state.projects ?? []);
  const add = useNexus((state) => state.addProject);
  const remove = useNexus((state) => state.removeProject);
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [status, setStatus] = useState(STATUSES[0]);
  const [deadline, setDeadline] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  return (
    <Page
      index="Фриланс"
      title="Проекты"
      lede="Карточка, которую можно показать: название, ссылка, срок, статус. Репозиторий или файл прикрепляется ссылкой, не загрузкой."
    >
      <form
        className="grid gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) {
            setError("Нужно название.");
            return;
          }
          setError("");
          add({ title: title.trim(), link: link.trim(), status, deadline, note: note.trim() });
          setTitle("");
          setLink("");
          setDeadline("");
          setNote("");
        }}
      >
        <label className="grid gap-1 text-sm">
          Название
          <input value={title} onChange={(event) => setTitle(event.target.value)} className="min-h-11 rounded-sm border border-line bg-bg px-3" />
        </label>
        <label className="grid gap-1 text-sm">
          Ссылка
          <input value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://" className="min-h-11 rounded-sm border border-line bg-bg px-3" />
        </label>
        <label className="grid gap-1 text-sm">
          Статус
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-11 rounded-sm border border-line bg-bg px-3">
            {STATUSES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Срок
          <input type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} className="min-h-11 rounded-sm border border-line bg-bg px-3" />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Что сделано
          <input value={note} onChange={(event) => setNote(event.target.value)} className="min-h-11 rounded-sm border border-line bg-bg px-3" />
        </label>
        <div className="sm:col-span-2">
          <Button variant="primary" type="submit">
            Прикрепить
          </Button>
          {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
        </div>
      </form>
      <ul className="mt-6">
        {projects.length === 0 ? <li className="text-sm text-subtle">Проектов нет.</li> : null}
        {projects.map((project) => (
          <li key={project.id} className="border-t border-line py-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-medium">{project.title}</h2>
                <p className="mt-1 text-xs text-subtle">
                  {project.status}
                  {project.deadline ? ` · ${project.deadline}` : ""}
                </p>
                {project.note ? <p className="mt-2 text-sm text-muted">{project.note}</p> : null}
                {project.link ? (
                  <a href={project.link} className="mt-2 inline-flex min-h-11 items-center text-sm text-primary" target="_blank" rel="noreferrer">
                    Открыть ссылку
                  </a>
                ) : null}
              </div>
              <button type="button" className="min-h-11 text-xs text-subtle" onClick={() => remove(project.id)}>
                Удалить
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Page>
  );
}
