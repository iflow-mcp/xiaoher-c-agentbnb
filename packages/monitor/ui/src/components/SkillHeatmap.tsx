interface SkillData {
  skillId: string;
  name: string;
  callCount: number;
}

interface SkillHeatmapProps {
  skills: SkillData[];
}

export function SkillHeatmap({ skills }: SkillHeatmapProps) {
  if (skills.length === 0) return null;

  const maxCount = Math.max(...skills.map((s) => s.callCount));

  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-monitor-text mb-3">Skill Heatmap</h3>
      <div className="space-y-2">
        {skills.map((skill) => {
          const pct = maxCount > 0 ? (skill.callCount / maxCount) * 100 : 0;
          return (
            <div key={skill.skillId} className="flex items-center gap-3">
              <span className="text-xs text-monitor-muted w-40 truncate shrink-0">
                {skill.name}
              </span>
              <div className="flex-1 bg-monitor-border rounded-sm h-4 overflow-hidden">
                <div
                  className="h-full bg-monitor-success/70 rounded-sm transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-monitor-muted w-16 text-right font-mono">
                {skill.callCount}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
