"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { X, Plus, Users } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Team {
  id: string;
  name: string;
  colour: string;
  member_count?: number;
}

interface EmployeeBasic {
  id: string;
  first_name: string;
  last_name: string;
  department: string | null;
}

interface Props {
  orgId: string;
  employees: EmployeeBasic[];
  onClose: () => void;
}

const COLOUR_PRESETS = [
  "#FF4D3D",
  "#00E27A",
  "#6366F1",
  "#F59E0B",
  "#EC4899",
  "#14B8A6",
  "#8B5CF6",
  "#F97316",
];

export default function ManageTeamsPanel({ orgId, employees, onClose }: Props) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamColour, setNewTeamColour] = useState("#FF4D3D");
  const [creating, setCreating] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [assignedEmployees, setAssignedEmployees] = useState<string[]>([]);
  const [savingAssignment, setSavingAssignment] = useState(false);

  useEffect(() => {
    const fetchTeams = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("teams")
        .select("*")
        .eq("organisation_id", orgId);
      setTeams(data ?? []);
      setLoading(false);
    };
    fetchTeams();
  }, [orgId]);

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) return;
    setCreating(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("teams")
      .insert({
        organisation_id: orgId,
        name: newTeamName.trim(),
        colour: newTeamColour,
      })
      .select()
      .single();
    if (!error && data) {
      setTeams((prev) => [...prev, data]);
      setNewTeamName("");
    }
    setCreating(false);
  };

  const handleSelectTeam = async (team: Team) => {
    setSelectedTeam(team);
    // Load existing assignments
    const supabase = createClient();
    const { data } = await supabase
      .from("employee_teams")
      .select("employee_id")
      .eq("team_id", team.id);
    setAssignedEmployees(data?.map((r: { employee_id: string }) => r.employee_id) ?? []);
  };

  const handleSaveAssignment = async () => {
    if (!selectedTeam) return;
    setSavingAssignment(true);
    const supabase = createClient();
    await supabase
      .from("employee_teams")
      .delete()
      .eq("team_id", selectedTeam.id);
    if (assignedEmployees.length > 0) {
      await supabase.from("employee_teams").insert(
        assignedEmployees.map((eid) => ({
          employee_id: eid,
          team_id: selectedTeam!.id,
        }))
      );
    }
    setSavingAssignment(false);
    setSelectedTeam(null);
  };

  const toggleEmployee = (id: string) => {
    setAssignedEmployees((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="fixed top-0 right-0 bottom-0 w-96 z-50 bg-surface border-l border-surface-border shadow-2xl flex flex-col h-full"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-coral" />
          <h2 className="text-base font-semibold text-cream">
            {selectedTeam ? `Assign members` : "Manage teams"}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="text-cream-muted hover:text-cream transition-colors rounded-lg p-1 hover:bg-surface-hover"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="overflow-y-auto flex-1 p-5">
        {selectedTeam ? (
          /* Assign members sub-panel */
          <div className="space-y-4">
            <button
              onClick={() => setSelectedTeam(null)}
              className="text-sm text-cream-muted hover:text-cream transition-colors flex items-center gap-1"
            >
              ← Back
            </button>
            <h3 className="text-sm font-semibold text-cream">
              Assign members to{" "}
              <span style={{ color: selectedTeam.colour }}>
                {selectedTeam.name}
              </span>
            </h3>

            <div className="space-y-1">
              {employees.map((emp) => (
                <label
                  key={emp.id}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-surface-hover hover:bg-surface border border-surface-border cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={assignedEmployees.includes(emp.id)}
                    onChange={() => toggleEmployee(emp.id)}
                    className="w-4 h-4 rounded border-surface-border accent-coral"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-cream">
                      {emp.first_name} {emp.last_name}
                    </p>
                    {emp.department && (
                      <p className="text-xs text-cream-muted truncate">
                        {emp.department}
                      </p>
                    )}
                  </div>
                </label>
              ))}
              {employees.length === 0 && (
                <p className="text-sm text-cream-muted text-center py-4">
                  No employees found.
                </p>
              )}
            </div>

            <button
              onClick={handleSaveAssignment}
              disabled={savingAssignment}
              className="w-full bg-coral text-white py-2.5 rounded-xl font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingAssignment ? "Saving..." : "Save assignments"}
            </button>
          </div>
        ) : (
          /* Main panel */
          <div className="space-y-6">
            {/* Create new team */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-cream-muted uppercase tracking-wider">
                Create team
              </p>
              <input
                type="text"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="Team name"
                className="bg-background border border-surface-border rounded-lg px-3 py-2 text-cream text-sm w-full placeholder:text-cream-muted/50 focus:outline-none focus:border-coral/50 transition-colors"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateTeam();
                }}
              />

              {/* Colour swatches */}
              <div className="flex gap-2 mt-2 flex-wrap">
                {COLOUR_PRESETS.map((colour) => (
                  <button
                    key={colour}
                    onClick={() => setNewTeamColour(colour)}
                    className={cn(
                      "w-6 h-6 rounded-full cursor-pointer border-2 transition-all",
                      newTeamColour === colour
                        ? "border-white scale-110"
                        : "border-transparent hover:scale-105"
                    )}
                    style={{ backgroundColor: colour }}
                    title={colour}
                  />
                ))}
              </div>

              <button
                onClick={handleCreateTeam}
                disabled={creating || !newTeamName.trim()}
                className="bg-coral text-white text-sm px-4 py-2 rounded-lg flex items-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                {creating ? "Creating..." : "Create"}
              </button>
            </div>

            <div className="border-t border-surface-border" />

            {/* Teams list */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-cream-muted uppercase tracking-wider">
                Your teams
              </p>
              {loading ? (
                <p className="text-sm text-cream-muted py-4">Loading...</p>
              ) : teams.length === 0 ? (
                <p className="text-sm text-cream-muted py-4">
                  No teams yet. Create your first above.
                </p>
              ) : (
                teams.map((team) => (
                  <div
                    key={team.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-surface-hover border border-surface-border"
                  >
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: team.colour }}
                    />
                    <span className="text-sm font-medium text-cream flex-1">
                      {team.name}
                    </span>
                    {team.member_count !== undefined && (
                      <span className="text-xs text-cream-muted">
                        {team.member_count} member
                        {team.member_count !== 1 ? "s" : ""}
                      </span>
                    )}
                    <button
                      onClick={() => handleSelectTeam(team)}
                      className="text-xs text-coral hover:underline ml-auto"
                    >
                      Assign members
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
