import { useNavigate } from "react-router-dom";
import ProjectForm from "../components/ProjectForm";
import { createProject } from "../api";

export default function NewProject() {
  const navigate = useNavigate();

  const handleSubmit = async (form) => {
    const project = await createProject(form);
    navigate(`/projects/${project.id}`);
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight mb-1">New project</h1>
      <p className="text-sm text-muted mb-8">
        Enter what you know today. RiskGuard will run its first Predict → Explain → Prevent pass immediately.
      </p>
      <ProjectForm onSubmit={handleSubmit} />
    </div>
  );
}
