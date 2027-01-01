"""Optional Hermes plugin. Installed by scripts/agent-ready/install.sh."""
import json
from pathlib import Path

SKILLS = json.loads('{"repo-guide": {"path": "skills/repo-guide/SKILL.md", "description": "Guides an agent through Smart Business Assistant Builder: read the repo instructions, run the app in project/, and use the existing lint and build checks."}}')

def register(ctx):
    here = Path(__file__).resolve().parent
    installed = here / "skills"
    candidates = [installed] if installed.is_dir() else []
    for name, info in SKILLS.items():
        path = installed / name / "SKILL.md" if candidates else here.parents[2] / info["path"]
        if not path.is_file():
            raise FileNotFoundError(f"Hermes skill missing: {path}")
        ctx.register_skill(name, path, description=info["description"])
