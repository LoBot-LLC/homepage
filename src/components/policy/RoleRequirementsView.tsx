"use client";

import { useMemo } from "react";
import { useApp } from "../Providers";
import { ROLE_ACCENTS, ROLE_IDS, RoleLogo, type RoleId } from "../RoleLogos";
import { RequirementMindmap } from "./RequirementMindmap";
import { RequirementTimeline, type RequirementTimelineStage } from "./RequirementTimeline";
import { RoleEmblem3D } from "./RoleEmblem3D";

export function RoleRequirementsView({
  roleId,
  onBackToRoles,
  onReturnToMenu,
}: {
  roleId: RoleId;
  onBackToRoles: () => void;
  onReturnToMenu: () => void;
}) {
  const { t } = useApp();
  const a = t.policy.applications;
  const accent = ROLE_ACCENTS[roleId];
  const role = t.careers.roles.items[ROLE_IDS.indexOf(roleId)];
  const roleApp = a.roles[roleId];
  const roleItems = roleApp.items;
  const uniform = a.uniform.items;
  const uniformItems = Object.values(uniform);
  const processItems = a.process.items;

  const stages = useMemo<RequirementTimelineStage[]>(
    () => [
      { ...a.stages[0], roleItems: [...roleItems], uniformItems: [uniform.proof] },
      { ...a.stages[1], roleItems: [], uniformItems: [uniform.cv, uniform.respectful] },
      { ...a.stages[2], roleItems: [], uniformItems: [uniform.waitFirst] },
      { ...a.stages[3], roleItems: [], uniformItems: [uniform.chooseMode, uniform.offline, uniform.online] },
      { ...a.stages[4], roleItems: [], uniformItems: [uniform.waitFinal] },
    ],
    [a, roleItems, uniform],
  );

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="relative h-32 w-32 shrink-0 sm:h-40 sm:w-40">
              <RoleEmblem3D
                roleId={roleId}
                className="h-full w-full overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white/70 dark:border-white/10 dark:bg-white/[0.04]"
              />
              <RoleLogo
                roleId={roleId}
                className="absolute -right-3 -bottom-3 h-12 w-12 drop-shadow-[0_8px_18px_rgba(15,23,42,0.18)]"
              />
            </div>

            <div>
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide uppercase"
                style={{
                  borderColor: `${accent.hex}55`,
                  backgroundColor: `${accent.hex}14`,
                  color: accent.hex,
                }}
              >
                {role.dept}
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                {role.title}
              </h2>
              <p className="mt-2 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
                {role.desc}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  {t.careers.roles.type}
                </span>
                {role.tracks.map((track) => (
                  <span
                    key={track}
                    className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:border-white/15 dark:text-slate-300"
                  >
                    {track}
                  </span>
                ))}
                {role.levels?.map((level) => (
                  <span
                    key={level}
                    className="rounded-full border border-brand-200 bg-brand-50/70 px-2.5 py-1 text-[11px] font-semibold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300"
                  >
                    {level}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 lg:flex-col lg:items-stretch">
            <button
              type="button"
              data-testid="return-to-menu"
              onClick={onReturnToMenu}
              className="btn-primary min-h-11 px-6"
            >
              {a.returnToMenu}
            </button>
            <button
              type="button"
              data-testid="back-to-roles"
              onClick={onBackToRoles}
              className="btn-secondary min-h-11 px-6"
            >
              {a.backToRoles}
            </button>
          </div>
        </div>

        <div
          className="card p-5 sm:p-6"
          style={{ borderLeft: `4px solid ${accent.hex}` }}
        >
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{a.roleSpecific}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{a.roleSpecificHint}</p>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {roleItems.map((item, i) => (
              <li
                key={i}
                className="flex gap-2.5 rounded-2xl bg-slate-50/80 p-3 text-sm leading-relaxed text-slate-700 dark:bg-white/[0.04] dark:text-slate-300"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: accent.hex }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <section aria-labelledby="role-timeline-heading">
          <h3
            id="role-timeline-heading"
            className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            {a.timelineTitle}
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {a.timelineSubtitle}
          </p>
          <RequirementTimeline
            stages={stages}
            labels={{ roleTag: a.timelineRoleTag, uniformTag: a.timelineUniformTag }}
            accent={accent}
          />
        </section>

        <section aria-labelledby="role-mindmap-heading">
          <h3
            id="role-mindmap-heading"
            className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            {a.mindmapTitle}
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {a.mindmapSubtitle}
          </p>
          <RequirementMindmap
            roleId={roleId}
            roleTitle={role.title}
            roleItems={[...roleItems]}
            uniformItems={uniformItems}
            processItems={[...processItems]}
            labels={{
              center: a.mindmapCenter,
              roleBranch: a.mindmapRoleBranch,
              uniformBranch: a.mindmapUniformBranch,
              processBranch: a.mindmapProcessBranch,
            }}
            accent={accent}
          />
        </section>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button type="button" onClick={onReturnToMenu} className="btn-primary min-h-11 px-6">
            {a.returnToMenu}
          </button>
          <button type="button" onClick={onBackToRoles} className="btn-secondary min-h-11 px-6">
            {a.backToRoles}
          </button>
        </div>
      </div>
    </div>
  );
}
