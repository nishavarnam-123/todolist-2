# To-Do List Application

This is a small, static To-Do List web application that stores tasks in your browser's localStorage.

Features implemented:

- Add new tasks with a name and optional description
- Add priority (High, Medium, Low)
- Add a due date
- Display tasks in a responsive card grid
- Mark tasks completed / pending
- Edit existing tasks (populate form to update)
- Delete tasks with confirmation
- Filter by All / Pending / Completed / High Priority
- Search tasks by name
- Show total tasks and completed tasks
- Save tasks across refreshes using localStorage
- Validation for empty task name
- Clear success / error toasts

How to run

1. Clone the repository:

   git clone https://github.com/nishavarnam-123/todolist-2.git

2. Open index.html in your browser (double-click or use a static server).

   - For development you can use a simple static server such as VS Code Live Server or Python's http.server:

     python3 -m http.server 8000

     Then open http://localhost:8000 in your browser.

Notes & implementation details

- This is a static frontend-only app (no backend). Tasks are saved to localStorage under the key `todo_tasks_v1`.
- Editing is implemented by populating the add form with the existing values and removing the original task; pressing "Add Task" will create the updated task.
- The UI is intentionally simple and accessible. It uses semantic elements, buttons for actions, and aria-live regions for dynamic content.

If you'd like me to:

- Add persistence to a server (Node/Express + a simple JSON file or a database)
- Convert this to a React/Vue/Angular single-page app
- Add sorting, recurring tasks, or reminders

Tell me which option and I will implement it next.
