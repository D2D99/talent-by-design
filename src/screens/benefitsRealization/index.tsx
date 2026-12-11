import React, { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import api from "../../services/axios";
import SpinnerLoader from "../../components/spinnerLoader";
import { useAuth } from "../../context/useAuth";

export const BenefitsRealizationDashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updatingCheckpoint, setUpdatingCheckpoint] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState(
    user?.orgName &&
      (user.orgName === "WTEC" || user.orgName === "Langara College")
      ? user.orgName
      : "Langara College",
  );
  // KPI-Level RAG model (no 1-5 score averaging)
  const [activeView, setActiveView] = useState<
    "DASHBOARD" | "BENEFITS_MAP" | "SURVEY" | "TECHNICAL"
  >("DASHBOARD");
  const [expandedDriver, setExpandedDriver] = useState<string | null>(null);
  const [showGovernance, setShowGovernance] = useState(false);

  // Modal State for Editing Recommendations / Next Actions
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [savingRecs, setSavingRecs] = useState(false);
  const [editedRecs, setEditedRecs] = useState<Record<string, string>>({});

  // Dynamic Excel & PowerPoint Export State
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPptx, setExportingPptx] = useState(false);
  const [exportingProgPptx, setExportingProgPptx] = useState(false);

  // Expandable Methodology & Governance Configuration
  const [showMethodology, setShowMethodology] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [governanceConfigState, setGovernanceConfigState] = useState<any>(null);
  const [driverPrioritiesState, setDriverPrioritiesState] = useState<
    Record<string, string>
  >({});

  // Manual Outcomes (Staff Training Completion) State
  const [trainedStaffInput, setTrainedStaffInput] = useState<number>(2);
  const [totalStaffInput, setTotalStaffInput] = useState<number>(2);
  const [savingOutcomes, setSavingOutcomes] = useState(false);

  // Benefits Checkpoint Tracker Modal (Dates, Owner, 2-Day Alerts)
  const [isCheckpointModalOpen, setIsCheckpointModalOpen] = useState(false);
  const [checkpointsEditState, setCheckpointsEditState] = useState<any[]>([]);
  const [savingCheckpoints, setSavingCheckpoints] = useState(false);

  // Survey Builder / MS Forms Import Modal
  const [isSurveyModalOpen, setIsSurveyModalOpen] = useState(false);
  const [surveyEditState, setSurveyEditState] = useState<any[]>([]);
  const [savingSurveys, setSavingSurveys] = useState(false);

  // Compact Actions & Exports Dropdown for <=1280px viewports
  const [isToolbarMenuOpen, setIsToolbarMenuOpen] = useState(false);

  // Editable Program Executive Summary Slide (Progress to Full Realization)
  const [isEditingProgramSlide, setIsEditingProgramSlide] = useState(false);
  const [programSlideDraft, setProgramSlideDraft] = useState<any>(null);
  const [savingProgramSlide, setSavingProgramSlide] = useState(false);

  const buildProgramSlideDefaults = (doc: any) => {
    const pr = doc?.programRollup || {};
    return {
      programTitle:
        pr.programTitle || "Langara Collaboration Platform (LCP) Program",
      programSubtitle:
        pr.programSubtitle ||
        "Turning technology investment into organizational value",
      summaryLabel: pr.summaryLabel || "Executive Benefits Summary",
      reportingDate: pr.reportingDate || "November 27, 2026",
      executiveNarrative:
        pr.executiveNarrative ||
        "The LCP Program is beginning to translate digital investment into measurable organizational value through improved collaboration, stronger information management, better technology utilization, and operational efficiencies across new department sites.",
      investmentLabel: pr.investmentLabel || "Investment to date",
      investmentValue: pr.investmentValue || "$612,433",
      investmentSubtext:
        pr.investmentSubtext ||
        "FY27 actual spend against $1.49M baseline budget",
      deliveryLabel: pr.deliveryLabel || "Delivery progress",
      deliveryValue: pr.deliveryValue || "5 of 9",
      deliverySubtext:
        pr.deliverySubtext || "New sites in operation | Project 1 of 7",
      forecastLabel: pr.forecastLabel || "Forecast position",
      forecastValue: pr.forecastValue || "8%",
      forecastSubtext:
        pr.forecastSubtext || "Favorable variance to FY27 baseline budget",
      realizationSectionTitle:
        pr.realizationSectionTitle ||
        "LCP Program – Progress to Full Realization",
      earlyEvidenceTitle:
        pr.earlyEvidenceTitle || "Early Evidence of Organizational Value",
      earlyEvidence:
        Array.isArray(pr.earlyEvidence) && pr.earlyEvidence.length >= 4
          ? pr.earlyEvidence.slice(0, 4).map((e: any) => ({
              title: e?.title || "",
              description: e?.description || "",
            }))
          : [
              {
                title: "Folders reduced 541 to 44 (-91.9%)",
                description: "to simplify navigation and information access",
              },
              {
                title: "Duplicate files reduced by 58.1%",
                description: "to strengthen a single source of truth",
              },
              {
                title: "Storage reduced by 15.1%",
                description: "for more efficient use of digital resources",
              },
              {
                title: "100% staff training completion",
                description:
                  "in the PRM pilot, indicating strong early adoption readiness",
              },
            ],
      nextOpportunityTitle: pr.nextOpportunityTitle || "Next Value Opportunity",
      nextOpportunityText:
        pr.nextOpportunityText ||
        "Scale adoption across remaining departments, strengthen information governance, and validate productivity and financial benefits as the program matures.",
      footerNote:
        pr.footerNote ||
        "Early operational evidence shown; realized financial savings not yet fully quantified.",
      programSponsor: pr.programSponsor || "Justin Yau",
      programManager: pr.programManager || "Seynabou Diack",
      startDate: pr.startDate || "Apr 1, 2025",
      endDate: pr.endDate || "Jan 31, 2028",
      projectProgress: pr.projectProgress || "1 of 7",
      newSitesInOperation: pr.newSitesInOperation || "5 of 9 in Project 1",
      approxTeamsRemaining: pr.approxTeamsRemaining ?? 20,
      budget:
        Array.isArray(pr.budget) && pr.budget.length > 0
          ? pr.budget.map((b: any) => ({
              fundType: b.fundType || "",
              baseline: b.baseline || "",
              ytd: b.ytd || "",
              etc: b.etc || "",
              eac: b.eac || "",
              variance: b.variance || "",
            }))
          : [
              {
                fundType: "Operating (FY27)",
                baseline: "$9,352",
                ytd: "$7,862",
                etc: "$1,490",
                eac: "$9,352",
                variance: "0%",
              },
              {
                fundType: "Capital (FY27)",
                baseline: "$1,481,566",
                ytd: "$604,571",
                etc: "$763,194",
                eac: "$1,367,765",
                variance: "8%",
              },
              {
                fundType: "TOTAL",
                baseline: "$1,490,918",
                ytd: "$612,433",
                etc: "$764,684",
                eac: "$1,377,117",
                variance: "8%",
              },
            ],
    };
  };

  const handleToggleProgramSlideEdit = () => {
    if (!isEditingProgramSlide) {
      setProgramSlideDraft(buildProgramSlideDefaults(data));
      setIsEditingProgramSlide(true);
    } else {
      setIsEditingProgramSlide(false);
    }
  };

  const handleSaveProgramSlide = async () => {
    if (!programSlideDraft) return;
    try {
      setSavingProgramSlide(true);
      const res = await api.put("/benefits/program-rollup", {
        orgName: selectedOrg,
        programRollup: programSlideDraft,
      });
      if (res.data?.success && res.data?.data) {
        setData(res.data.data);
        setIsEditingProgramSlide(false);
        toast.success(
          "Program Dashboard figures & slide content saved & synced to PPTX!",
        );
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "Failed to save Program Dashboard figures",
      );
    } finally {
      setSavingProgramSlide(false);
    }
  };

  const userRole = (user?.role || "").toLowerCase();
  const isSuperAdmin = userRole === "superadmin";
  const isAuthorizedAdmin = isSuperAdmin || userRole === "admin";

  // Multi-Project / Multi-Site Selection & KPI-Level RAG Management (+/-, Edit, N/A, Override)
  const [selectedProjectId, setSelectedProjectId] = useState<string>("P1");
  const [selectedSiteId, setSelectedSiteId] = useState<string>("P1-S1");
  const [isKpiModalOpen, setIsKpiModalOpen] = useState(false);
  const [kpiDraftScorecard, setKpiDraftScorecard] = useState<any[]>([]);
  const [kpiDraftOverrideRag, setKpiDraftOverrideRag] =
    useState<string>("Auto");
  const [kpiDraftOverrideReason, setKpiDraftOverrideReason] =
    useState<string>("");
  const [kpiActiveDriverId, setKpiActiveDriverId] = useState<string>("B1");
  const [savingKpis, setSavingKpis] = useState(false);

  // + Add Project / Site Modal
  const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState(false);
  const [addProjectForm, setAddProjectForm] = useState({
    mode: "site" as "site" | "project",
    projectId: "P1",
    projectName: "",
    siteName: "",
    departmentCode: "",
    goLiveDate: "TBD",
    benefitsOwner: "",
  });
  const [savingProjectSite, setSavingProjectSite] = useState(false);

  const computeKpiRagStats = (kpis: any[] = [], overrideRag = "Auto") => {
    let green = 0;
    let amber = 0;
    let red = 0;
    let grey = 0;
    (kpis || []).forEach((k: any) => {
      const s = (k?.ragStatus || "").trim();
      if (s === "Green") green++;
      else if (s === "Amber") amber++;
      else if (s === "Red") red++;
      else grey++;
    });
    const quantifiedTotal = green + amber + red;
    const greenPct =
      quantifiedTotal > 0 ? Math.round((green / quantifiedTotal) * 100) : 0;
    let autoRag = "Not Quantified";
    if (quantifiedTotal > 0) {
      if (greenPct >= 75) autoRag = "Green";
      else if (greenPct >= 50) autoRag = "Amber";
      else autoRag = "Red";
    }
    const effectiveRag =
      overrideRag && overrideRag !== "Auto" ? overrideRag : autoRag;
    return {
      green,
      amber,
      red,
      grey,
      quantifiedTotal,
      greenPct,
      autoRag,
      overrideRag: overrideRag || "Auto",
      effectiveRag,
    };
  };

  const projectsList: any[] = Array.isArray(data?.projects)
    ? data.projects
    : [];
  const activeProject =
    projectsList.find((p: any) => p.projectId === selectedProjectId) ||
    projectsList[0] ||
    null;
  const activeSite =
    activeProject?.sites?.find((s: any) => s.siteId === selectedSiteId) ||
    activeProject?.sites?.[0] ||
    null;
  const activeScorecard: any[] =
    (activeSite?.scorecard && activeSite.scorecard.length > 0
      ? activeSite.scorecard
      : data?.scorecard) || [];
  const activeSiteKpis: any[] = activeScorecard.flatMap(
    (d: any) => d.kpis || [],
  );
  const activeSiteRag = computeKpiRagStats(
    activeSiteKpis,
    activeSite?.overrideRag || data?.siteOverrideRag || "Auto",
  );

  const openKpiManager = (driverId = "B1") => {
    setKpiDraftScorecard(JSON.parse(JSON.stringify(activeScorecard || [])));
    setKpiDraftOverrideRag(
      activeSite?.overrideRag || data?.siteOverrideRag || "Auto",
    );
    setKpiDraftOverrideReason(
      activeSite?.overrideReason || data?.siteOverrideReason || "",
    );
    setKpiActiveDriverId(driverId);
    setIsKpiModalOpen(true);
  };

  const handleSaveSiteKpis = async () => {
    try {
      setSavingKpis(true);
      const res = await api.put("/benefits/kpis", {
        orgName: selectedOrg,
        projectId: activeProject?.projectId || "P1",
        siteId: activeSite?.siteId || "P1-S1",
        scorecard: kpiDraftScorecard,
        overrideRag: kpiDraftOverrideRag,
        overrideReason: kpiDraftOverrideReason,
      });
      if (res.data?.success && res.data?.data) {
        setData(res.data.data);
        setIsKpiModalOpen(false);
        toast.success("KPI-level RAG scorecard saved & synced to exports!");
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to save KPI scorecard",
      );
    } finally {
      setSavingKpis(false);
    }
  };

  const handleQuickSiteOverride = async (nextOverride: string) => {
    try {
      const res = await api.put("/benefits/kpis", {
        orgName: selectedOrg,
        projectId: activeProject?.projectId || "P1",
        siteId: activeSite?.siteId || "P1-S1",
        overrideRag: nextOverride,
      });
      if (res.data?.success && res.data?.data) {
        setData(res.data.data);
        toast.success(
          nextOverride === "Auto"
            ? "Site RAG reset to automatic (>=75% Green rule)"
            : `Site RAG manually overridden to ${nextOverride}`,
        );
      }
    } catch {
      toast.error("Failed to update Site RAG override");
    }
  };

  const handleAddProjectOrSite = async () => {
    if (
      addProjectForm.mode === "project" &&
      !addProjectForm.projectName.trim()
    ) {
      toast.error("Please enter a Project Name");
      return;
    }
    if (addProjectForm.mode === "site" && !addProjectForm.siteName.trim()) {
      toast.error("Please enter a Site / Department Name");
      return;
    }
    try {
      setSavingProjectSite(true);
      const res = await api.post("/benefits/projects", {
        orgName: selectedOrg,
        ...addProjectForm,
      });
      if (res.data?.success && res.data?.data) {
        const updatedDoc = res.data.data;
        setData(updatedDoc);
        // Auto-select newly added project/site
        const lastProj = updatedDoc.projects?.[updatedDoc.projects.length - 1];
        if (addProjectForm.mode === "project" && lastProj) {
          setSelectedProjectId(lastProj.projectId);
          if (lastProj.sites?.[0]) setSelectedSiteId(lastProj.sites[0].siteId);
        } else {
          const targetP = updatedDoc.projects?.find(
            (p: any) => p.projectId === addProjectForm.projectId,
          );
          const lastSite = targetP?.sites?.[targetP.sites.length - 1];
          if (targetP && lastSite) {
            setSelectedProjectId(targetP.projectId);
            setSelectedSiteId(lastSite.siteId);
          }
        }
        setIsAddProjectModalOpen(false);
        setAddProjectForm({
          mode: "site",
          projectId: activeProject?.projectId || "P1",
          projectName: "",
          siteName: "",
          departmentCode: "",
          goLiveDate: "TBD",
          benefitsOwner: "",
        });
        toast.success(
          addProjectForm.mode === "project"
            ? "New Project Wave added!"
            : "New Department Site added with standard B1–B9 KPI template!",
        );
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to add project/site");
    } finally {
      setSavingProjectSite(false);
    }
  };

  const renderRagPill = (rag: string) => {
    if (rag === "Green")
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E8F8EE] text-[#1E824C] border border-[#A9DFBF] whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1E824C]" />
          Green
        </span>
      );
    if (rag === "Amber")
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FFF9E6] text-[#B45309] border border-[#FAD7A0] whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-[#F29705]" />
          Amber
        </span>
      );
    if (rag === "Red")
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5] whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D9534F]" />
          Red
        </span>
      );
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
        {rag || "Not Quantified"}
      </span>
    );
  };

  useEffect(() => {
    if (
      user?.orgName &&
      (user.orgName === "WTEC" || user.orgName === "Langara College")
    ) {
      setSelectedOrg(user.orgName);
    }
  }, [user?.orgName]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isEditModalOpen) {
        setIsEditModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isEditModalOpen]);

  const handleExportExcel = async () => {
    try {
      setExportingExcel(true);
      const siteQuery =
        activeProject?.projectId && activeSite?.siteId
          ? `&projectId=${encodeURIComponent(activeProject.projectId)}&siteId=${encodeURIComponent(activeSite.siteId)}`
          : "";
      const res = await api.get(
        `/benefits/export-excel?orgName=${encodeURIComponent(selectedOrg)}${siteQuery}`,
        { responseType: "blob" },
      );
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${selectedOrg.replace(/\s+/g, "_")}_Benefits_Realization_Scorecard.xlsx`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Excel scorecard downloaded successfully!");
    } catch (err) {
      toast.error("Failed to export Excel scorecard");
    } finally {
      setExportingExcel(false);
    }
  };

  const handleExportPptx = async () => {
    try {
      setExportingPptx(true);
      const res = await api.get(
        `/benefits/export-pptx?orgName=${encodeURIComponent(selectedOrg)}`,
        { responseType: "blob" },
      );
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${selectedOrg.replace(/\s+/g, "_")}_Executive_Scorecard.pptx`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Dynamic Executive PowerPoint (.pptx) downloaded!");
    } catch (err) {
      console.warn("Dynamic PPTX endpoint fallback triggered:", err);
      // Graceful fallback to public master PPTX if server route is waking up
      const link = document.createElement("a");
      link.href = "/Langara_PRM_Executive_Scorecard.pptx";
      link.setAttribute("download", "Langara_PRM_Executive_Scorecard.pptx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Executive PowerPoint (.pptx) downloaded!");
    } finally {
      setExportingPptx(false);
    }
  };

  const handleExportProgramPptx = async () => {
    try {
      setExportingProgPptx(true);
      const siteQuery =
        activeProject?.projectId && activeSite?.siteId
          ? `&projectId=${encodeURIComponent(activeProject.projectId)}&siteId=${encodeURIComponent(activeSite.siteId)}`
          : "";
      const res = await api.get(
        `/benefits/export-pptx?orgName=${encodeURIComponent(selectedOrg)}&type=program${siteQuery}`,
        { responseType: "blob" },
      );
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${selectedOrg.replace(/\s+/g, "_")}_Program_Benefits_Dashboard.pptx`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Program Benefits Dashboard (.pptx) downloaded!");
    } catch (err) {
      console.warn("Dynamic Program PPTX fallback triggered:", err);
      const link = document.createElement("a");
      link.href = "/Langara_Program_Benefits_Dashboard.pptx";
      link.setAttribute("download", "Langara_Program_Benefits_Dashboard.pptx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Program Benefits Dashboard (.pptx) downloaded!");
    } finally {
      setExportingProgPptx(false);
    }
  };

  const fetchBenefits = async () => {
    try {
      setLoading(true);
      const res = await api.get(
        `/benefits?orgName=${encodeURIComponent(selectedOrg)}`,
      );
      if (res.data?.success && res.data?.data) {
        const doc = res.data.data;
        setData(doc);
        if (doc.governanceConfig) {
          setGovernanceConfigState(doc.governanceConfig);
        }
        const prioMap: Record<string, string> = {};
        (doc.scorecard || []).forEach((d: any) => {
          prioMap[d.driverId] = d.strategicPriority || "Human Capacity";
        });
        setDriverPrioritiesState(prioMap);
        setTrainedStaffInput(doc.outcomes?.trainedStaff ?? 2);
        setTotalStaffInput(doc.outcomes?.totalStaff ?? 2);
        setCheckpointsEditState(doc.checkpoints || []);
        setSurveyEditState(doc.surveyQuestions || []);

        const initialRecs: Record<string, string> = {};
        (doc.needsAttention || []).forEach((na: any) => {
          initialRecs[na.id] = na.recommendation || "";
        });
        setEditedRecs(initialRecs);
      }
    } catch (err) {
      console.error("Failed to load benefits data from backend API:", err);
      toast.error("Failed to load Benefits Realization data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBenefits();
  }, [selectedOrg]);

  const handleCheckpointSelect = async (cpNum: number) => {
    try {
      setUpdatingCheckpoint(true);
      const res = await api.put("/benefits/checkpoint", {
        orgName: selectedOrg,
        checkpointNumber: cpNum,
      });
      if (res.data?.success) {
        toast.success(`Active review gate switched to Checkpoint ${cpNum}`);
        setData(res.data.data);
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to update review gate",
      );
    } finally {
      setUpdatingCheckpoint(false);
    }
  };

  const handleSaveRecommendations = async () => {
    try {
      setSavingRecs(true);
      for (const [id, recommendation] of Object.entries(editedRecs)) {
        await api.put("/benefits/needs-attention", {
          orgName: selectedOrg,
          id,
          recommendation,
        });
      }
      toast.success("Action recommendations updated successfully!");
      setIsEditModalOpen(false);
      await fetchBenefits();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to save recommendations",
      );
    } finally {
      setSavingRecs(false);
    }
  };

  const handleSaveGovernanceConfig = async () => {
    try {
      setSavingConfig(true);
      const res = await api.put("/benefits/governance-config", {
        orgName: selectedOrg,
        governanceConfig: governanceConfigState,
        driverPriorities: driverPrioritiesState,
      });
      if (res.data?.success) {
        toast.success(
          "Governance config, thresholds & Benefits Map updated successfully!",
        );
        setIsConfigModalOpen(false);
        await fetchBenefits();
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.message ||
          "Failed to update governance configuration",
      );
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSaveOutcomes = async () => {
    try {
      setSavingOutcomes(true);
      const res = await api.put("/benefits/outcomes", {
        orgName: selectedOrg,
        trainedStaff: trainedStaffInput,
        totalStaff: totalStaffInput,
      });
      if (res.data?.success) {
        toast.success("Staff training completion metrics updated!");
        await fetchBenefits();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update outcomes");
    } finally {
      setSavingOutcomes(false);
    }
  };

  const handleSaveCheckpointsTracker = async () => {
    // Enforce chronological order: Checkpoint 1 <= Checkpoint 2 <= ... <= Checkpoint 5
    const sortedCps = [...checkpointsEditState].sort(
      (a: any, b: any) => Number(a.checkpointNumber) - Number(b.checkpointNumber),
    );
    let prevDate: Date | null = null;
    let prevLabel = "";
    for (const cp of sortedCps) {
      if (cp.dueDate) {
        const raw = String(cp.dueDate).split("T")[0];
        const d = new Date(`${raw}T12:00:00`);
        if (!Number.isNaN(d.getTime())) {
          if (prevDate && d.getTime() < prevDate.getTime()) {
            toast.error(
              `Checkpoint ${cp.checkpointNumber} (${cp.name}) date cannot be earlier than ${prevLabel}. Dates must follow CP1 → CP2 → CP3 → CP4 → CP5.`,
            );
            return;
          }
          prevDate = d;
          prevLabel = `Checkpoint ${cp.checkpointNumber}`;
        }
      }
    }

    try {
      setSavingCheckpoints(true);
      const res = await api.put("/benefits/checkpoints-tracker", {
        orgName: selectedOrg,
        checkpoints: checkpointsEditState,
      });
      if (res.data?.success) {
        if (res.data?.data) setData(res.data.data);
        toast.success("Checkpoint calendar, owners & 2-day alerts saved!");
        setIsCheckpointModalOpen(false);
        await fetchBenefits();
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to update checkpoint tracker",
      );
    } finally {
      setSavingCheckpoints(false);
    }
  };

  const handleSaveSurveys = async () => {
    try {
      setSavingSurveys(true);
      const res = await api.put("/benefits/surveys", {
        orgName: selectedOrg,
        surveyQuestions: surveyEditState,
      });
      if (res.data?.success) {
        toast.success("Change Management survey questions & scores saved!");
        setIsSurveyModalOpen(false);
        await fetchBenefits();
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to save survey questions",
      );
    } finally {
      setSavingSurveys(false);
    }
  };

  const handleMsFormsCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || "");
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        toast.error(
          "CSV file must include a header row and at least one question row.",
        );
        return;
      }
      const parsed = lines.slice(1).map((line, idx) => {
        const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        const mean = Number(cols[5]) || 4.0;
        return {
          id: `MSF-${idx + 1}`,
          domain: cols[0] || "MS Forms Import",
          question: cols[1] || "Imported Question",
          benefitLink: cols[2] || "B8",
          siteOwnerScore: cols[3] || "-",
          siteMemberScore: cols[4] || "-",
          meanScore: mean,
          floorStatus:
            mean >= 4.0
              ? "Above Target"
              : mean >= 3.0
                ? "Above Floor"
                : "Below Floor",
          source: "MS Forms",
        };
      });
      setSurveyEditState(parsed);
      toast.success(
        `Imported ${parsed.length} rows from MS Forms CSV! Click Save to publish.`,
      );
    };
    reader.readAsText(file);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "On Track":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[9.5px] 2xl:text-[10px] font-bold bg-[#E8F8EE] text-[#1E824C] border border-[#A3E4D7]/50 whitespace-nowrap shrink-0">
            <Icon
              icon="solar:check-circle-bold"
              width={11}
              className="text-[#27AE60]"
            />
            On Track
          </span>
        );
      case "Verified":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[9.5px] 2xl:text-[10px] font-bold bg-[#E8F8EE] text-[#1E824C] border border-[#A3E4D7]/50 whitespace-nowrap shrink-0">
            <Icon
              icon="solar:check-circle-bold"
              width={11}
              className="text-[#27AE60]"
            />
            Verified
          </span>
        );
      case "Monitor":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[9.5px] 2xl:text-[10px] font-bold bg-[#FFF9E6] text-[#D35400] border border-[#FAD7A0]/60 whitespace-nowrap shrink-0">
            <Icon
              icon="solar:danger-circle-bold"
              width={11}
              className="text-[#F39C12]"
            />
            Monitor
          </span>
        );
      case "Progressing":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[9.5px] 2xl:text-[10px] font-bold bg-[#EBF5FB] text-[#2980B9] border border-[#AED6F1]/60 whitespace-nowrap shrink-0">
            <Icon
              icon="solar:info-circle-bold"
              width={11}
              className="text-[#3498DB]"
            />
            Progressing
          </span>
        );
      case "Dollar Savings Not Quantified":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8.5px] sm:text-[9px] 2xl:text-[9.5px] font-bold bg-[#EBF5FB] text-[#2980B9] border border-[#AED6F1]/60 whitespace-nowrap shrink-0">
            <Icon
              icon="solar:info-circle-bold"
              width={11}
              className="text-[#3498DB]"
            />
            Dollar Savings Not Quantified
          </span>
        );
      default:
        return (
          <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-[9.5px] 2xl:text-[10px] bg-slate-100 text-slate-700 whitespace-nowrap shrink-0">
            {status}
          </span>
        );
    }
  };

  if (loading && !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <SpinnerLoader />
      </div>
    );
  }

  if (!loading && !data) {
    return (
      <div className="bg-white border border-slate-200 p-8 rounded-[16px] text-center space-y-4 my-6 shadow-sm">
        <Icon
          icon="solar:danger-triangle-linear"
          width={48}
          className="mx-auto text-amber-500"
        />
        <h3 className="text-xl font-bold text-slate-800">
          Benefits Dashboard Data Unavailable
        </h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Could not retrieve scorecard records for {selectedOrg}. Please ensure
          the backend is running and try again.
        </p>
        <button
          onClick={fetchBenefits}
          className="px-5 py-2 bg-[#F15A22] text-white text-xs font-bold rounded-full hover:bg-[#F15A22] transition cursor-pointer"
        >
          Retry Loading
        </button>
      </div>
    );
  }

  return (
    <div className="langara-branding-scope bg-white border border-[#D1D2D4] shadow-[0_4px_12px_rgba(241,90,34,0.06)] sm:p-6 p-4 rounded-[12px] mt-6 min-h-[calc(100vh-162px)] space-y-3.5 sm:space-y-4">
      {/* =========================================================================
          TOP CONTROLS TOOLBAR (Export, Switchers, Edit)
          ========================================================================= */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-3 sm:p-3.5 rounded-[12px] border border-slate-200/80 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
          <span className="whitespace-nowrap">
            Live M365 Realization Data Active
          </span>
          <span className="text-slate-300 hidden sm:inline">|</span>
          {isSuperAdmin ? (
            <select
              value={selectedOrg}
              onChange={(e) => setSelectedOrg(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded px-2.5 py-1 text-xs font-semibold focus:outline-none cursor-pointer w-full sm:w-auto"
            >
              <option value="Langara College">
                Langara College (Vancouver, BC)
              </option>
            </select>
          ) : (
            <span className="bg-orange-50 border border-orange-200 text-[#F15A22] rounded px-2.5 py-1 text-xs font-extrabold">
              {selectedOrg} (Isolated Client Tenant)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-start md:justify-end gap-2">
          {/* COMPACT TOOLS & EXPORTS DROPDOWN MENU (All Screen Sizes: Mobile, 1280px, Desktop) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsToolbarMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 px-3.5 py-1.5 bg-gradient-to-r from-[#F15A22] to-[#F29705] text-white text-xs font-bold rounded-[8px] hover:opacity-95 transition cursor-pointer shadow-2xs"
            >
              <Icon icon="solar:tuning-2-bold" width={15} />
              <span className="whitespace-nowrap">Tools &amp; Exports</span>
              <Icon
                icon={
                  isToolbarMenuOpen
                    ? "solar:alt-arrow-up-linear"
                    : "solar:alt-arrow-down-linear"
                }
                width={13}
              />
            </button>

            {isToolbarMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setIsToolbarMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-[12px] shadow-xl border border-slate-200 py-1.5 z-40 text-xs font-bold text-slate-700 animate-in fade-in duration-150">
                  <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-slate-400 font-extrabold">
                    Governance &amp; Actions
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMethodology(!showMethodology);
                      setIsToolbarMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-orange-50 hover:text-[#F15A22] text-left transition cursor-pointer"
                  >
                    <Icon
                      icon="solar:info-circle-bold"
                      width={15}
                      className="text-[#F15A22]"
                    />
                    <span>Methodology &amp; Legend</span>
                  </button>

                  {isAuthorizedAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setIsConfigModalOpen(true);
                          setIsToolbarMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-100 text-slate-900 text-left transition cursor-pointer"
                      >
                        <Icon
                          icon="solar:settings-bold"
                          width={15}
                          className="text-amber-500"
                        />
                        <span>Config Worksheet</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCheckpointModalOpen(true);
                          setIsToolbarMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-orange-50 hover:text-[#F15A22] text-left transition cursor-pointer"
                      >
                        <Icon
                          icon="solar:calendar-mark-bold"
                          width={15}
                          className="text-[#F15A22]"
                        />
                        <span>Checkpoint Tracker</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsEditModalOpen(true);
                      setIsToolbarMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-orange-50 hover:text-[#F15A22] text-left transition cursor-pointer"
                  >
                    <Icon
                      icon="lucide:pencil"
                      width={14}
                      className="text-[#F15A22]"
                    />
                    <span>Edit Actions</span>
                  </button>

                  <div className="my-1.5 border-t border-slate-100" />
                  <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-slate-400 font-extrabold">
                    Dynamic Reports
                  </div>

                  <button
                    type="button"
                    disabled={exportingExcel}
                    onClick={() => {
                      setIsToolbarMenuOpen(false);
                      handleExportExcel();
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-emerald-50 text-[#1B5E20] text-left transition cursor-pointer disabled:opacity-50"
                  >
                    <Icon
                      icon={
                        exportingExcel
                          ? "eos-icons:loading"
                          : "vscode-icons:file-type-excel"
                      }
                      width={15}
                    />
                    <span>
                      {exportingExcel
                        ? "Generating Excel..."
                        : "Export Excel (.xlsx)"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={exportingPptx}
                    onClick={() => {
                      setIsToolbarMenuOpen(false);
                      handleExportPptx();
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-orange-50 text-[#F15A22] text-left transition cursor-pointer disabled:opacity-50"
                  >
                    <Icon
                      icon={
                        exportingPptx
                          ? "eos-icons:loading"
                          : "solar:presentation-graph-bold"
                      }
                      width={15}
                    />
                    <span>
                      {exportingPptx
                        ? "Generating Deck..."
                        : "Executive Deck (.pptx)"}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          MULTI-PROJECT / SITE SELECTOR + SITE RAG RULE & OVERRIDE + "+ ADD PROJECT / SITE"
          ========================================================================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-slate-50/90 border border-slate-200/90 rounded-[12px] px-3.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
            <Icon
              icon="solar:buildings-2-bold-duotone"
              width={15}
              className="text-[#F15A22]"
            />
            Project &amp; Site:
          </span>
          <select
            value={`${activeProject?.projectId || "P1"}::${activeSite?.siteId || "P1-S1"}`}
            onChange={(e) => {
              const [pId, sId] = e.target.value.split("::");
              setSelectedProjectId(pId);
              setSelectedSiteId(sId);
            }}
            className="bg-white border border-slate-200 text-slate-800 rounded-[8px] px-2.5 py-1 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-[#F15A22] cursor-pointer"
          >
            {(projectsList.length > 0
              ? projectsList
              : [
                  {
                    projectId: "P1",
                    projectName: "Project 1 — Admin Group 1",
                    sites: [
                      {
                        siteId: "P1-S1",
                        siteName: "Privacy & Records Management (PRM)",
                      },
                    ],
                  },
                ]
            ).map((proj: any) =>
              (proj.sites || []).length > 0 ? (
                proj.sites.map((st: any) => (
                  <option
                    key={`${proj.projectId}::${st.siteId}`}
                    value={`${proj.projectId}::${st.siteId}`}
                  >
                    {proj.projectName} ➔ {st.siteName}
                  </option>
                ))
              ) : (
                <option
                  key={`${proj.projectId}::NONE`}
                  value={`${proj.projectId}::NONE`}
                >
                  {proj.projectName} (No sites yet)
                </option>
              ),
            )}
          </select>

          {isAuthorizedAdmin && (
            <button
              type="button"
              onClick={() => {
                setAddProjectForm((prev) => ({
                  ...prev,
                  projectId: activeProject?.projectId || "P1",
                }));
                setIsAddProjectModalOpen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#F15A22] hover:bg-[#d94d1a] text-white text-[11px] font-bold transition cursor-pointer shadow-2xs"
            >
              <Icon icon="lucide:plus" width={13} />
              <span>Add Project / Site</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Site Overall RAG Badge + Rule Tooltip */}
          <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-[8px] px-2.5 py-1">
            <span className="text-[10.5px] font-bold text-slate-500">
              Site RAG:
            </span>
            {renderRagPill(activeSiteRag.effectiveRag)}
            <span className="text-[10.5px] font-semibold text-slate-600">
              ({activeSiteRag.greenPct}% Green • {activeSiteRag.green}G /{" "}
              {activeSiteRag.amber}A / {activeSiteRag.red}R
              {activeSiteRag.grey > 0 ? ` • ${activeSiteRag.grey} Grey` : ""})
            </span>
          </div>

          {/* Benefits Owner Manual Override Selector */}
          {isAuthorizedAdmin && (
            <select
              value={activeSiteRag.overrideRag}
              onChange={(e) => handleQuickSiteOverride(e.target.value)}
              title="Auto rule: >=75% KPIs Green = Green, 50–74% = Amber, <50% = Red. Benefits Owner may override."
              className="bg-white border border-slate-200 text-slate-700 rounded-[8px] px-2 py-1 text-[11px] font-bold focus:outline-none cursor-pointer"
            >
              <option value="Auto">RAG: Auto (≥75% Rule)</option>
              <option value="Green">Owner Override: Green</option>
              <option value="Amber">Owner Override: Amber</option>
              <option value="Red">Owner Override: Red</option>
            </select>
          )}

          {/* Program-Wide Site RAG Roll-Up Counts */}
          {data?.programSiteRagCounts && (
            <div className="inline-flex items-center gap-1.5 bg-[#FFF7ED] border border-[#FBE0B5] rounded-[8px] px-2.5 py-1 text-[10.5px] font-bold text-slate-700">
              <span>All Sites ({data.programSiteRagCounts.total}):</span>
              <span className="text-[#1E824C]">
                {data.programSiteRagCounts.green}G
              </span>
              <span className="text-[#B45309]">
                {data.programSiteRagCounts.amber}A
              </span>
              <span className="text-[#B91C1C]">
                {data.programSiteRagCounts.red}R
              </span>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          VIEW SWITCHER TABS (EXECUTIVE DASHBOARD, BENEFITS MAP & PROGRAM ROLL-UP, SURVEY RESULTS, TECHNICAL AUDIT)
          ========================================================================= */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1 text-xs font-bold overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveView("DASHBOARD")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-t-[8px] transition cursor-pointer border-b-2 whitespace-nowrap ${
            activeView === "DASHBOARD"
              ? "border-[#F15A22] text-[#F15A22] bg-orange-50/60"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Icon icon="solar:widget-bold-duotone" width={16} />
          <span>Executive Dashboard</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView("BENEFITS_MAP")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-t-[8px] transition cursor-pointer border-b-2 whitespace-nowrap ${
            activeView === "BENEFITS_MAP"
              ? "border-[#F15A22] text-[#F15A22] bg-orange-50/60"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Icon icon="solar:pie-chart-2-bold-duotone" width={16} />
          <span>Benefits Map &amp; Program Roll-Up</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView("SURVEY")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-t-[8px] transition cursor-pointer border-b-2 whitespace-nowrap ${
            activeView === "SURVEY"
              ? "border-[#F15A22] text-[#F15A22] bg-orange-50/60"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Icon icon="solar:chat-round-line-bold-duotone" width={16} />
          <span>Survey Results (n=2, Nov 4, 2026)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView("TECHNICAL")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-t-[8px] transition cursor-pointer border-b-2 whitespace-nowrap ${
            activeView === "TECHNICAL"
              ? "border-[#F15A22] text-[#F15A22] bg-orange-50/60"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Icon icon="solar:server-square-bold-duotone" width={16} />
          <span>M365 Technical Audit (Nov 5, 2026)</span>
        </button>
      </div>

      {/* =========================================================================
          EXPANDABLE METHODOLOGY, THRESHOLDS & COLOUR CODING LEGEND
          ========================================================================= */}
      {showMethodology && (
        <div className="bg-gradient-to-r from-orange-50/80 via-white to-slate-50 border border-orange-200/90 rounded-[14px] p-4 sm:p-5 shadow-xs space-y-4 animate-in fade-in duration-300">
          <div className="flex items-center justify-between border-b border-orange-200/60 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#F15A22] text-white flex items-center justify-center font-bold text-xs">
                <Icon icon="solar:document-text-bold" width={16} />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
                  Governance Methodology, Performance Thresholds &amp; Color
                  Legend
                </h3>
                <p className="text-[11px] text-slate-500">
                  Standardized framework applied across all Langara Digital
                  Roadmap (LDR) programs and benefit checkpoints
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowMethodology(false)}
              className="p-1 hover:bg-orange-100/70 rounded-md text-slate-400 hover:text-slate-700 transition cursor-pointer"
            >
              <Icon icon="lucide:x" width={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Column 1: 1-5 Scoring Methodology */}
            <div className="bg-white p-3.5 rounded-[10px] border border-slate-200 shadow-2xs space-y-2">
              <div className="flex items-center gap-1.5 font-extrabold text-slate-900 border-b border-slate-100 pb-1.5">
                <Icon
                  icon="solar:chart-bold"
                  className="text-[#F15A22]"
                  width={15}
                />
                <span>1–5 Scoring Scale Definition</span>
              </div>
              <div className="space-y-1.5">
                {(
                  governanceConfigState?.scoringMethodology || [
                    {
                      level: 1,
                      label: "Critical Gap",
                      description: "Not started / compliance failure (<2.0)",
                      color: "#D9534F",
                    },
                    {
                      level: 2,
                      label: "Emerging",
                      description: "Early adoption; coaching needed (2.0–2.9)",
                      color: "#F29705",
                    },
                    {
                      level: 3,
                      label: "Established",
                      description:
                        "Operating floor met; active monitoring (3.0–3.4)",
                      color: "#FCB511",
                    },
                    {
                      level: 4,
                      label: "Advanced",
                      description: "Target realized; modern habits (3.5–4.4)",
                      color: "#1E824C",
                    },
                    {
                      level: 5,
                      label: "Optimized",
                      description:
                        "Institutional maturity; automated (4.5–5.0)",
                      color: "#155724",
                    },
                  ]
                ).map((sm: any) => (
                  <div
                    key={sm.level}
                    className="flex items-start gap-2 p-1.5 rounded hover:bg-slate-50"
                  >
                    <span
                      className="px-1.5 py-0.5 rounded text-[10px] font-black text-white shrink-0 mt-0.5"
                      style={{ backgroundColor: sm.color || "#6D6E70" }}
                    >
                      {sm.level}
                    </span>
                    <div>
                      <div className="font-bold text-slate-900 leading-tight">
                        {sm.label}
                      </div>
                      <div className="text-[10.5px] text-slate-500 leading-snug">
                        {sm.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Performance Thresholds & Rules */}
            <div className="bg-white p-3.5 rounded-[10px] border border-slate-200 shadow-2xs space-y-2">
              <div className="flex items-center gap-1.5 font-extrabold text-slate-900 border-b border-slate-100 pb-1.5">
                <Icon
                  icon="solar:tuning-square-2-bold"
                  className="text-[#F15A22]"
                  width={15}
                />
                <span>Performance Thresholds</span>
              </div>
              <div className="space-y-2 text-[11px]">
                <div className="p-2 bg-slate-50 rounded border border-slate-100">
                  <div className="font-bold text-slate-800 flex items-center justify-between">
                    <span>Site Overall RAG (% KPIs Green)</span>
                    <span className="text-[10px] text-slate-500 font-semibold">
                      Target: ≥ 75% Green
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 mt-1 text-[10px] font-semibold text-center">
                    <span className="bg-emerald-50 text-emerald-800 p-0.5 rounded border border-emerald-200">
                      ≥ 75% Green
                    </span>
                    <span className="bg-amber-50 text-amber-800 p-0.5 rounded border border-amber-200">
                      50–74% Amb
                    </span>
                    <span className="bg-rose-50 text-rose-800 p-0.5 rounded border border-rose-200">
                      &lt; 50% Red
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Unquantified &amp; N/A KPIs appear as Grey and are excluded
                    from the denominator. Benefits Owner override supported.
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded border border-slate-100">
                  <div className="font-bold text-slate-800 flex items-center justify-between">
                    <span>Folder &amp; File Hygiene</span>
                    <span className="text-[10px] text-slate-500 font-semibold">
                      Audited: -91.9%
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 mt-1 text-[10px] font-semibold text-center">
                    <span className="bg-emerald-50 text-emerald-800 p-0.5 rounded border border-emerald-200">
                      ≥ 80% Green
                    </span>
                    <span className="bg-amber-50 text-amber-800 p-0.5 rounded border border-amber-200">
                      50–79% Amb
                    </span>
                    <span className="bg-rose-50 text-rose-800 p-0.5 rounded border border-rose-200">
                      &lt; 50% Red
                    </span>
                  </div>
                </div>

                <div className="p-2 bg-slate-50 rounded border border-slate-100">
                  <div className="font-bold text-slate-800 flex items-center justify-between">
                    <span>Purview Security Labelling</span>
                    <span className="text-[10px] text-rose-600 font-bold">
                      Current: 0%
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 mt-1 text-[10px] font-semibold text-center">
                    <span className="bg-emerald-50 text-emerald-800 p-0.5 rounded border border-emerald-200">
                      ≥ 90% Green
                    </span>
                    <span className="bg-amber-50 text-amber-800 p-0.5 rounded border border-amber-200">
                      50–89% Amb
                    </span>
                    <span className="bg-rose-50 text-rose-800 p-0.5 rounded border border-rose-200">
                      &lt; 50% Red
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 3: Health Status, Colors & Realization Index */}
            <div className="bg-white p-3.5 rounded-[10px] border border-slate-200 shadow-2xs space-y-2">
              <div className="flex items-center gap-1.5 font-extrabold text-slate-900 border-b border-slate-100 pb-1.5">
                <Icon
                  icon="solar:palette-round-bold"
                  className="text-[#F15A22]"
                  width={15}
                />
                <span>Health Colors &amp; Realization Index</span>
              </div>
              <div className="space-y-1.5">
                {(
                  governanceConfigState?.ragColors || [
                    {
                      status: "On Track",
                      label: "Green",
                      code: "#1E824C",
                      meaning: "Target met / low risk; on schedule.",
                    },
                    {
                      status: "Monitor / Progressing",
                      label: "Amber",
                      code: "#F29705",
                      meaning: "Approaching target; attention required.",
                    },
                    {
                      status: "Needs Attention",
                      label: "Red",
                      code: "#D9534F",
                      meaning: "Below floor; steering escalation needed.",
                    },
                    {
                      status: "Verified",
                      label: "Blue",
                      code: "#468CD2",
                      meaning: "Mathematically audited & verified.",
                    },
                  ]
                ).map((rc: any) => (
                  <div
                    key={rc.label}
                    className="flex items-center gap-2 p-1 rounded hover:bg-slate-50"
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                      style={{ backgroundColor: rc.code }}
                    ></span>
                    <span className="font-bold text-slate-800 w-14 shrink-0">
                      {rc.label}:
                    </span>
                    <span className="text-[10.5px] text-slate-600 leading-tight">
                      {rc.meaning}
                    </span>
                  </div>
                ))}
              </div>

              {/* Realization Index Formula Box */}
              <div className="p-2.5 bg-orange-50/70 border border-orange-200 rounded-[8px] text-[10.5px] text-slate-700 space-y-1 mt-2">
                <div className="font-extrabold text-[#F15A22] flex items-center gap-1">
                  <Icon icon="solar:calculator-minimalistic-bold" width={13} />
                  <span>KPI-Level RAG &amp; Site Roll-Up Rule</span>
                </div>
                <div>
                  <span className="font-bold text-slate-900">
                    No Blended Averages:
                  </span>{" "}
                  Each technical M365 KPI &amp; survey metric under B1–B9 is
                  evaluated separately against its own threshold.
                </div>
                <div>
                  <span className="font-bold text-slate-900">
                    Site Overall RAG:
                  </span>{" "}
                  ≥75% Green = Green • 50–74% = Amber • &lt;50% = Red (Grey /
                  N/A excluded; Benefits Owner override supported).
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 1: MAIN CLIENT DASHBOARD CANVAS (MATCHING EXACT UPLOADED IMAGE)
          ========================================================================= */}
      {activeView === "DASHBOARD" && (
        <div className="bg-white rounded-[16px] border border-slate-200 shadow-sm p-3.5 sm:p-5 md:p-6 space-y-4">
          {/* 1. TOP HEADER ROW */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 pb-3.5 border-b border-slate-200 flex-wrap">
            {/* Logo & Title */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-3.5">
              <div className="flex items-center gap-2.5 shrink-0">
                {/* Langara College Official Logo */}
                <img
                  src="/langara_logo.png"
                  alt="Langara. ʔə ƛ̓ xʷməθkʷəy̓əm | at Musqueam"
                  className="h-8 sm:h-10 md:h-11 w-auto object-contain shrink-0"
                />

                {/* Orange Slanted Parallelogram Accent */}
                <div
                  className="w-4 sm:w-5 h-8 sm:h-9 bg-gradient-to-b from-[#F15A22] to-[#F29705] transform -skew-x-12 rounded-[2px] shrink-0"
                  aria-hidden="true"
                ></div>
              </div>

              {/* Dashboard Titles */}
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-black text-[#000000] tracking-tight leading-snug">
                  {activeSite?.siteName || "Privacy and Records Management"}{" "}
                  Benefits Dashboard
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
                  Langara Collaboration Platform (LCP)
                </p>
              </div>
            </div>

            {/* Metadata Badges (Responsive: 2x2 grid on mobile, inline divider on desktop) */}
            <div className="grid grid-cols-2 sm:flex sm:items-center sm:divide-x divide-slate-300 bg-slate-50/90 p-2 sm:px-3 sm:py-1.5 rounded-[10px] border border-slate-200/80 text-xs gap-y-1.5 sm:gap-y-0">
              <div className="sm:px-3">
                <span className="text-[10.5px] sm:text-[11px] font-bold text-slate-500 mr-1">
                  Program:
                </span>
                <span className="font-extrabold text-[#F15A22]">LCP</span>
              </div>
              <div className="sm:px-3">
                <span className="text-[10.5px] sm:text-[11px] font-bold text-slate-500 mr-1">
                  Project:
                </span>
                <span className="font-extrabold text-[#F15A22]">
                  {activeProject?.projectName || "Admin Group 1"}
                </span>
              </div>
              <div className="sm:px-3">
                <span className="text-[10.5px] sm:text-[11px] font-bold text-slate-500 mr-1">
                  Business Unit:
                </span>
                <span className="font-extrabold text-[#F15A22]">
                  {activeSite?.departmentCode || activeSite?.siteName || "PRM"}
                </span>
              </div>
              <div className="sm:px-3">
                <span className="text-[10.5px] sm:text-[11px] font-bold text-slate-500 mr-1">
                  Go-Live:
                </span>
                <span className="font-extrabold text-[#F15A22]">
                  {activeSite?.goLiveDate || data?.goLiveDate || "June 2, 2026"}
                </span>
              </div>
            </div>
          </div>

          {/* 2. STRATEGIC ALIGNMENT BANNER */}
          <div className="bg-slate-50/90 border border-slate-200/90 rounded-[10px] p-3 sm:p-3.5 flex flex-col md:flex-row md:items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-orange-100 flex items-center justify-center text-[#F15A22] shrink-0">
                <Icon icon="solar:target-bold-duotone" width={18} />
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-[#000000] tracking-tight whitespace-nowrap">
                Strategic Alignment
              </span>
            </div>

            <div className="hidden md:block w-px h-6 bg-slate-300 shrink-0"></div>

            <p className="text-[11.5px] sm:text-xs font-medium text-slate-700 leading-relaxed">
              {data?.strategicAlignmentStatement ||
                "Advances Langara's Digital Roadmap by modernizing information management, strengthening collaboration, and enabling a more secure, compliant and efficient service environment."}
            </p>
          </div>

          {/* 3. ROW 1: THREE CORE CARDS
            Card 1: Overall Benefits Realization (Adaptive: Full on < xl, 4 cols on xl)
            Card 2: Key Outcomes (Adaptive: 6 cols on md-lg, 4 cols on xl)
            Card 3: Value Demonstrated to Date (Adaptive: 6 cols on md-lg, 4 cols on xl)
        */}
          <div className="grid grid-cols-12 gap-3.5 2xl:gap-4">
            {/* Card 1: Overall Benefits Realization */}
            <div className="col-span-12 md:col-span-6 xl:col-span-4 bg-gradient-to-br from-[#F15A22] via-[#F29705] to-[#FCB511] text-white rounded-[14px] p-3.5 sm:p-4 2xl:p-5 shadow-sm flex flex-col justify-between overflow-hidden">
              <div>
                <h2 className="text-sm sm:text-base 2xl:text-lg font-black tracking-tight mb-2.5 sm:mb-3 2xl:mb-4">
                  Overall Benefits Realization
                </h2>

                <div className="flex 2xl:flex-row flex-col 2xl:items-center justify-between gap-2.5 sm:gap-3 min-w-0">
                  {/* Circular Gauge */}
                  <div className="relative flex flex-col items-center justify-center shrink-0 w-[120px] h-[120px] 2xl:w-[150px] 2xl:h-[150px] self-center">
                    <svg
                      viewBox="0 0 100 100"
                      className="w-full h-full rotate-[-90deg]"
                    >
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        stroke="rgba(255, 255, 255, 0.25)"
                        strokeWidth="8.5"
                        fill="transparent"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        stroke="#FFFFFF"
                        strokeWidth="8.5"
                        strokeDasharray="238.76"
                        strokeDashoffset={
                          238.76 - (238.76 * activeSiteRag.greenPct) / 100
                        }
                        strokeLinecap="round"
                        fill="transparent"
                        className="transition-all duration-700 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1">
                      <span className="text-base sm:text-lg 2xl:text-2xl font-black leading-none text-white tracking-tight">
                        {activeSiteRag.greenPct}%
                      </span>
                      <span className="text-[7.5px] sm:text-[8px] 2xl:text-[9px] font-extrabold text-white/95 mt-1 uppercase tracking-normal whitespace-nowrap">
                        KPIs Green
                      </span>
                      <span className="text-[7px] font-bold text-white/85 mt-0.5 whitespace-nowrap">
                        {activeSiteRag.green}G • {activeSiteRag.amber}A •{" "}
                        {activeSiteRag.red}R
                      </span>
                    </div>
                  </div>

                  {/* 4 Pillars List (Dynamic from active site KPIs) */}
                  {(() => {
                    const isUnquant = activeSiteRag.quantifiedTotal === 0;
                    const getDriverRag = (id: string) => {
                      const d = activeScorecard.find(
                        (x: any) => x.driverId === id,
                      );
                      return computeKpiRagStats(d?.kpis || [], "Auto");
                    };
                    const b8Rag = getDriverRag("B8");
                    const b2Rag = getDriverRag("B2");
                    const toPill = (
                      rag: string,
                      greenLbl = "On Track",
                      amberLbl = "Monitor",
                    ) => {
                      if (isUnquant || rag === "Not Quantified")
                        return {
                          label: "Pending",
                          bg: "bg-white/20 text-white",
                          icon: "solar:clock-circle-linear",
                          iconCls: "text-white/90",
                        };
                      if (rag === "Green")
                        return {
                          label: greenLbl,
                          bg: "bg-white text-[#1B5E20]",
                          icon: "solar:check-circle-bold",
                          iconCls: "text-[#2E7D32]",
                        };
                      if (rag === "Red")
                        return {
                          label: "Needs Focus",
                          bg: "bg-rose-100 text-rose-800",
                          icon: "solar:danger-circle-bold",
                          iconCls: "text-rose-600",
                        };
                      return {
                        label: amberLbl,
                        bg: "bg-[#FFF9C4] text-[#F15A22]",
                        icon: "solar:danger-circle-bold",
                        iconCls: "text-[#F29705]",
                      };
                    };
                    const pillars = [
                      {
                        label: "Delivery",
                        icon: "solar:laptop-outline",
                        pill: toPill(
                          isUnquant ? "Not Quantified" : activeSiteRag.effectiveRag,
                          "On Track",
                          "Progressing",
                        ),
                      },
                      {
                        label: "Adoption",
                        icon: "solar:users-group-rounded-linear",
                        pill: toPill(b8Rag.effectiveRag, "On Track", "Monitor"),
                      },
                      {
                        label: "Benefits",
                        icon: "solar:chart-2-linear",
                        pill: toPill(
                          activeSiteRag.effectiveRag,
                          "On Track",
                          "Progressing",
                        ),
                      },
                      {
                        label: "Risk & Compliance",
                        icon: "solar:shield-check-linear",
                        pill: toPill(b2Rag.effectiveRag, "On Track", "Monitor"),
                      },
                    ];
                    return (
                      <div className="flex flex-col gap-1.5 sm:gap-2 2xl:gap-2.5 flex-1 min-w-0 text-xs">
                        {pillars.map((p) => (
                          <div
                            key={p.label}
                            className="flex items-center justify-between gap-1.5 min-w-0"
                          >
                            <div className="flex items-center gap-1 font-bold text-white text-[10px] sm:text-[10.5px] 2xl:text-xs truncate min-w-0">
                              <Icon
                                icon={p.icon}
                                width={13}
                                className="text-white/90 shrink-0"
                              />
                              <span className="truncate">{p.label}</span>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8.5px] sm:text-[9px] 2xl:text-[10px] font-bold shadow-2xs shrink-0 whitespace-nowrap ${p.pill.bg}`}
                            >
                              <Icon
                                icon={p.pill.icon}
                                width={9.5}
                                className={p.pill.iconCls}
                              />
                              {p.pill.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Card 2: Key Outcomes (Post-Go-Live) */}
            <div className="col-span-12 md:col-span-6 xl:col-span-4 bg-white rounded-[14px] border border-slate-200/90 p-3.5 sm:p-4 2xl:p-5 shadow-2xs flex flex-col justify-between overflow-hidden">
              <div>
                <h3 className="text-xs sm:text-sm 2xl:text-base font-extrabold text-[#000000] tracking-tight mb-2.5 sm:mb-3 2xl:mb-4">
                  Key Outcomes{" "}
                  <span className="font-normal text-slate-500">
                    (Post-Go-Live)
                  </span>
                </h3>

                <div className="grid grid-cols-3 divide-x divide-slate-200 text-center">
                  {/* 1. Folder Count */}
                  <div className="px-1 sm:px-1.5 2xl:px-2 space-y-1 min-w-0">
                    <div className="flex justify-center text-slate-700">
                      <Icon
                        icon="solar:folder-with-files-linear"
                        width={18}
                        className="text-slate-600"
                      />
                    </div>
                    <div
                      className="text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] font-bold text-slate-700 leading-tight"
                      title="Folder Count"
                    >
                      Folder Count
                    </div>
                    <div className="text-xs sm:text-[13px] 2xl:text-base font-black text-[#F15A22] leading-none whitespace-nowrap tracking-tight flex items-center justify-center gap-0.5">
                      <span>
                        {data?.outcomes?.folderCount?.baseline || 541}
                      </span>
                      <span className="text-slate-400 font-normal text-[9px] 2xl:text-[10px]">
                        ➔
                      </span>
                      <span>{data?.outcomes?.folderCount?.current || 44}</span>
                    </div>
                    <div className="text-[9px] sm:text-[9.5px] 2xl:text-[11px] font-bold text-slate-500 whitespace-nowrap">
                      ({data?.outcomes?.folderCount?.percentChange || -91.9}%)
                    </div>
                    <div className="text-[8.5px] sm:text-[9px] 2xl:text-[10px] text-slate-400 leading-tight">
                      Max depth: 8 ➔ 2
                    </div>
                    <div className="pt-2 sm:pt-3 flex justify-center">
                      <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[8.5px] 2xl:text-[9.5px] font-extrabold bg-[#E8F8EE] text-[#1E824C] leading-tight text-center">
                        ↑ Simpler structure
                      </span>
                    </div>
                  </div>

                  {/* 2. Duplicate Files */}
                  <div className="px-1 sm:px-1.5 2xl:px-2 space-y-1 min-w-0">
                    <div className="flex justify-center text-slate-700">
                      <Icon
                        icon="solar:layers-minimalistic-linear"
                        width={18}
                        className="text-slate-600"
                      />
                    </div>
                    <div
                      className="text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] font-bold text-slate-700 leading-tight"
                      title="Duplicate Files"
                    >
                      Duplicate Files
                    </div>
                    <div className="text-xs sm:text-[13px] 2xl:text-base font-black text-[#F15A22] leading-none whitespace-nowrap tracking-tight flex items-center justify-center gap-0.5">
                      <span>
                        {data?.outcomes?.duplicateFiles?.baseline || 117}
                      </span>
                      <span className="text-slate-400 font-normal text-[9px] 2xl:text-[10px]">
                        ➔
                      </span>
                      <span>
                        {data?.outcomes?.duplicateFiles?.current || 49}
                      </span>
                    </div>
                    <div className="text-[9px] sm:text-[9.5px] 2xl:text-[11px] font-bold text-slate-500 whitespace-nowrap">
                      ({data?.outcomes?.duplicateFiles?.percentChange || -58.1}
                      %)
                    </div>
                    <div className="pt-5 sm:pt-6 flex justify-center">
                      <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[8.5px] 2xl:text-[9.5px] font-extrabold bg-[#E8F8EE] text-[#1E824C] leading-tight text-center">
                        ↑ Less redundancy
                      </span>
                    </div>
                  </div>

                  {/* 3. Generic File Names */}
                  <div className="px-1 sm:px-1.5 2xl:px-2 space-y-1 min-w-0">
                    <div className="flex justify-center text-slate-700">
                      <Icon
                        icon="solar:magnifer-linear"
                        width={18}
                        className="text-slate-600"
                      />
                    </div>
                    <div
                      className="text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] font-bold text-slate-700 leading-tight"
                      title="Generic Names"
                    >
                      Generic Names
                    </div>
                    <div className="text-xs sm:text-[13px] 2xl:text-base font-black text-[#F15A22] leading-none whitespace-nowrap tracking-tight flex items-center justify-center gap-0.5">
                      <span>
                        {data?.outcomes?.genericNames?.baseline || 347}
                      </span>
                      <span className="text-slate-400 font-normal text-[9px] 2xl:text-[10px]">
                        ➔
                      </span>
                      <span>{data?.outcomes?.genericNames?.current || 41}</span>
                    </div>
                    <div className="text-[9px] sm:text-[9.5px] 2xl:text-[11px] font-bold text-slate-500 whitespace-nowrap">
                      ({data?.outcomes?.genericNames?.percentChange || -88.2}%)
                    </div>
                    <div className="pt-5 sm:pt-6 flex justify-center">
                      <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[8.5px] 2xl:text-[9.5px] font-extrabold bg-[#E8F8EE] text-[#1E824C] leading-tight text-center">
                        ↑ Better findability
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Value Demonstrated to Date */}
            <div className="col-span-12 xl:col-span-4 bg-white rounded-[14px] border border-slate-200/90 p-3.5 sm:p-4 2xl:p-5 shadow-2xs flex flex-col justify-between overflow-hidden">
              <div>
                <div className="flex items-center gap-1.5 sm:gap-2 mb-2.5 sm:mb-3 2xl:mb-4">
                  <Icon
                    icon="solar:chart-square-bold"
                    width={18}
                    className="text-[#F15A22] shrink-0"
                  />
                  <h3 className="text-xs sm:text-sm 2xl:text-base font-extrabold text-[#000000] tracking-tight">
                    Value Demonstrated to Date
                  </h3>
                </div>

                <div className="space-y-2 sm:space-y-2.5 2xl:space-y-3 text-xs leading-snug">
                  {/* 1 */}
                  <div className="flex items-start gap-2">
                    <Icon
                      icon="solar:document-text-bold"
                      width={16}
                      className="text-[#F15A22] shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <strong className="text-[#F15A22] font-black text-[11px] sm:text-[11.5px] 2xl:text-xs block">
                        91.9% fewer folders
                      </strong>
                      <p className="text-slate-600 mt-0.5 text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] leading-tight">
                        541 reduced to 44; flatter structure and easier
                        navigation.
                      </p>
                    </div>
                  </div>

                  {/* 2 */}
                  <div className="flex items-start gap-2">
                    <Icon
                      icon="solar:layers-bold"
                      width={16}
                      className="text-[#F15A22] shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <strong className="text-[#F15A22] font-black text-[11px] sm:text-[11.5px] 2xl:text-xs block">
                        58.1% fewer duplicate files
                      </strong>
                      <p className="text-slate-600 mt-0.5 text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] leading-tight">
                        117 reduced to 49; improved information hygiene.
                      </p>
                    </div>
                  </div>

                  {/* 3 */}
                  <div className="flex items-start gap-2">
                    <Icon
                      icon="solar:shield-check-bold"
                      width={16}
                      className="text-[#F15A22] shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <strong className="text-[#F15A22] font-black text-[11px] sm:text-[11.5px] 2xl:text-xs block">
                        Stronger access controls
                      </strong>
                      <p className="text-slate-600 mt-0.5 text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] leading-tight">
                        0 "Everyone" grants; 0 folder-level exceptions.
                      </p>
                    </div>
                  </div>

                  {/* 4 */}
                  <div className="flex items-start gap-2">
                    <Icon
                      icon="solar:hourglass-line"
                      width={16}
                      className="text-[#F15A22] shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <strong className="text-[#F15A22] font-black text-[11px] sm:text-[11.5px] 2xl:text-xs block">
                        Benefits still to validate
                      </strong>
                      <p className="text-slate-600 mt-0.5 text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] leading-tight">
                        Measurable time savings, sustained adoption and records
                        compliance.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* =========================================================================
            4. ROW 2: BENEFIT CHECKPOINTS (CONNECTED STAGE-GATE STEPPER)
            ========================================================================= */}
          <div className="bg-slate-50/70 border border-slate-200/90 rounded-[14px] p-3 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-[8px] bg-orange-100 flex items-center justify-center text-[#F15A22] shrink-0">
                <Icon icon="solar:calendar-bold-duotone" width={20} />
              </div>
              <span className="text-sm sm:text-base font-extrabold text-[#000000] tracking-tight leading-tight">
                Benefit
                <br className="hidden sm:inline" /> Checkpoints
              </span>
            </div>

            {/* Stepper Grid (Responsive: 1 col on mobile, 2 cols on small tablet, 5 cols on lg/xl) */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 items-stretch gap-2">
              {/* Checkpoint 1 */}
              <button
                type="button"
                disabled={updatingCheckpoint}
                onClick={() => handleCheckpointSelect(1)}
                className={`rounded-[10px] p-2.5 text-center transition cursor-pointer shadow-2xs flex flex-col justify-between ${
                  data?.activeCheckpointNumber === 1
                    ? "bg-[#056839] text-white border border-[#047857] shadow-md transform sm:scale-[1.02]"
                    : "bg-white border border-slate-200 hover:border-emerald-300"
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Icon
                    icon="solar:check-circle-bold"
                    width={15}
                    className={
                      data?.activeCheckpointNumber === 1
                        ? "text-white"
                        : "text-[#27AE60]"
                    }
                  />
                  <span
                    className={`text-xs font-black ${data?.activeCheckpointNumber === 1 ? "text-white" : "text-slate-800"}`}
                  >
                    Checkpoint 1
                  </span>
                </div>
                <div
                  className={`text-[11px] font-semibold ${data?.activeCheckpointNumber === 1 ? "text-white/90" : "text-slate-500"}`}
                >
                  Baseline
                </div>
                <div
                  className={`text-xs font-black mt-0.5 ${data?.activeCheckpointNumber === 1 ? "text-white" : "text-slate-600"}`}
                >
                  Baseline (Not Quantified)
                </div>
                {(() => {
                  const cp1 = (data?.checkpoints || []).find(
                    (c: any) => Number(c.checkpointNumber) === 1,
                  );
                  const dt = cp1?.dueDate
                    ? new Date(`${String(cp1.dueDate).split("T")[0]}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                    : cp1?.targetDate || "";
                  return dt ? (
                    <div
                      className={`text-[10px] font-bold mt-0.5 ${data?.activeCheckpointNumber === 1 ? "text-white/85" : "text-slate-500"}`}
                    >
                      {dt}
                    </div>
                  ) : null;
                })()}
              </button>

              {/* Checkpoint 2 (ACTIVE HERO GATE) */}
              <button
                type="button"
                disabled={updatingCheckpoint}
                onClick={() => handleCheckpointSelect(2)}
                className={`rounded-[10px] p-2.5 text-center transition cursor-pointer flex flex-col justify-between ${
                  (data?.activeCheckpointNumber || 2) === 2
                    ? "bg-[#056839] text-white border border-[#047857] shadow-md transform sm:scale-[1.02]"
                    : "bg-white border border-slate-200 hover:border-emerald-300 shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 mb-0.5">
                  <Icon
                    icon="solar:check-circle-bold"
                    width={16}
                    className={
                      (data?.activeCheckpointNumber || 2) === 2
                        ? "text-white"
                        : "text-[#27AE60]"
                    }
                  />
                  <span
                    className={`text-xs font-black ${(data?.activeCheckpointNumber || 2) === 2 ? "text-white" : "text-slate-800"}`}
                  >
                    Checkpoint 2
                  </span>
                </div>
                <div
                  className={`text-[10.5px] font-bold ${(data?.activeCheckpointNumber || 2) === 2 ? "text-white/90" : "text-slate-500"}`}
                >
                  Hypercare / Op Readiness
                </div>
                <div
                  className={`text-sm sm:text-base font-black mt-0.5 ${(data?.activeCheckpointNumber || 2) === 2 ? "text-white" : "text-[#27AE60]"}`}
                >
                  {activeSiteRag.greenPct}% Green
                </div>
                <div
                  className={`text-[9.5px] font-bold ${(data?.activeCheckpointNumber || 2) === 2 ? "text-white/85" : "text-slate-500"}`}
                >
                  {activeSiteRag.green}G • {activeSiteRag.amber}A •{" "}
                  {activeSiteRag.red}R
                </div>
                {(() => {
                  const cp2 = (data?.checkpoints || []).find(
                    (c: any) => Number(c.checkpointNumber) === 2,
                  );
                  const dt = cp2?.dueDate
                    ? new Date(`${String(cp2.dueDate).split("T")[0]}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                    : cp2?.targetDate || "";
                  return dt ? (
                    <div
                      className={`text-[9.5px] font-semibold mt-0.5 ${(data?.activeCheckpointNumber || 2) === 2 ? "text-white/80" : "text-slate-400"}`}
                    >
                      {dt}
                    </div>
                  ) : null;
                })()}
              </button>

              {/* Checkpoint 3 */}
              <button
                type="button"
                disabled={updatingCheckpoint}
                onClick={() => handleCheckpointSelect(3)}
                className={`rounded-[10px] p-2.5 text-center transition cursor-pointer flex flex-col justify-between ${
                  data?.activeCheckpointNumber === 3
                    ? "bg-[#056839] text-white border border-[#047857] shadow-md transform sm:scale-[1.02]"
                    : "bg-white/80 border border-slate-200/90 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Icon
                    icon="solar:calendar-linear"
                    width={15}
                    className={
                      data?.activeCheckpointNumber === 3
                        ? "text-white"
                        : "text-slate-400"
                    }
                  />
                  <span
                    className={`text-xs font-bold ${data?.activeCheckpointNumber === 3 ? "text-white" : "text-slate-700"}`}
                  >
                    Checkpoint 3
                  </span>
                </div>
                <div
                  className={`text-[11px] font-semibold ${data?.activeCheckpointNumber === 3 ? "text-white/90" : "text-slate-500"}`}
                >
                  90 Days After Op Handover
                </div>
                <div
                  className={`text-xs font-bold mt-1 ${data?.activeCheckpointNumber === 3 ? "text-white" : "text-slate-600"}`}
                >
                  {(() => {
                    const cp3 = (data?.checkpoints || []).find(
                      (c: any) => Number(c.checkpointNumber) === 3,
                    );
                    const dt = cp3?.dueDate
                      ? new Date(`${String(cp3.dueDate).split("T")[0]}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                      : cp3?.targetDate || "Nov 2026";
                    return `TBC • KPI RAG (${dt})`;
                  })()}
                </div>
              </button>

              {/* Checkpoint 4 */}
              <button
                type="button"
                disabled={updatingCheckpoint}
                onClick={() => handleCheckpointSelect(4)}
                className={`rounded-[10px] p-2.5 text-center transition cursor-pointer flex flex-col justify-between ${
                  data?.activeCheckpointNumber === 4
                    ? "bg-[#056839] text-white border border-[#047857] shadow-md transform sm:scale-[1.02]"
                    : "bg-white/80 border border-slate-200/90 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Icon
                    icon="solar:calendar-linear"
                    width={15}
                    className={
                      data?.activeCheckpointNumber === 4
                        ? "text-white"
                        : "text-slate-400"
                    }
                  />
                  <span
                    className={`text-xs font-bold ${data?.activeCheckpointNumber === 4 ? "text-white" : "text-slate-700"}`}
                  >
                    Checkpoint 4
                  </span>
                </div>
                <div
                  className={`text-[11px] font-semibold ${data?.activeCheckpointNumber === 4 ? "text-white/90" : "text-slate-500"}`}
                >
                  9-12 Month Post Go-Live
                </div>
                <div
                  className={`text-xs font-bold mt-1 ${data?.activeCheckpointNumber === 4 ? "text-white" : "text-slate-600"}`}
                >
                  {(() => {
                    const cp4 = (data?.checkpoints || []).find(
                      (c: any) => Number(c.checkpointNumber) === 4,
                    );
                    const dt = cp4?.dueDate
                      ? new Date(`${String(cp4.dueDate).split("T")[0]}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                      : cp4?.targetDate || "~ TBD";
                    return `TBC • KPI RAG (${dt})`;
                  })()}
                </div>
              </button>

              {/* Checkpoint 5 */}
              <button
                type="button"
                disabled={updatingCheckpoint}
                onClick={() => handleCheckpointSelect(5)}
                className={`rounded-[10px] p-2.5 text-center transition cursor-pointer flex flex-col justify-between ${
                  data?.activeCheckpointNumber === 5
                    ? "bg-[#056839] text-white border border-[#047857] shadow-md transform sm:scale-[1.02]"
                    : "bg-white/80 border border-slate-200/90 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Icon
                    icon="solar:calendar-linear"
                    width={15}
                    className={
                      data?.activeCheckpointNumber === 5
                        ? "text-white"
                        : "text-slate-400"
                    }
                  />
                  <span
                    className={`text-xs font-bold ${data?.activeCheckpointNumber === 5 ? "text-white" : "text-slate-700"}`}
                  >
                    Checkpoint 5
                  </span>
                </div>
                <div
                  className={`text-[11px] font-semibold ${data?.activeCheckpointNumber === 5 ? "text-white/90" : "text-slate-500"}`}
                >
                  Program Closure
                </div>
                <div
                  className={`text-xs font-bold mt-1 ${data?.activeCheckpointNumber === 5 ? "text-white" : "text-slate-600"}`}
                >
                  {(() => {
                    const cp5 = (data?.checkpoints || []).find(
                      (c: any) => Number(c.checkpointNumber) === 5,
                    );
                    const dt = cp5?.dueDate
                      ? new Date(`${String(cp5.dueDate).split("T")[0]}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                      : cp5?.targetDate || "~ TBD";
                    return `TBC • KPI RAG (${dt})`;
                  })()}
                </div>
              </button>
            </div>
          </div>

          {/* =========================================================================
            5. ROW 3: THREE BOTTOM CARDS
            Card 1: What's Working
            Card 2: Focus Areas & Next Actions
            Card 3: Benefits Scorecard (B1 – B9)
            ========================================================================= */}
          <div className="grid grid-cols-12 gap-3.5 2xl:gap-4">
            {/* Card 1: What's Working (6 cols on md-lg, 3 cols on xl) */}
            <div className="col-span-12 md:col-span-6 xl:col-span-3 bg-[#F2FBF5] rounded-[14px] border border-[#C8E6C9] p-3 sm:p-3.5 2xl:p-4 flex flex-col justify-between overflow-hidden">
              <div>
                <div className="flex items-center gap-1.5 sm:gap-2 mb-2.5 sm:mb-3">
                  <Icon
                    icon="solar:check-circle-bold"
                    width={20}
                    className="text-[#2E7D32] shrink-0"
                  />
                  <h3 className="text-xs sm:text-sm 2xl:text-base font-black text-[#1B5E20] tracking-tight">
                    What's Working
                  </h3>
                </div>

                <div className="space-y-2 sm:space-y-2.5 text-xs leading-relaxed text-slate-800">
                  <div className="flex items-start gap-1.5 min-w-0">
                    <Icon
                      icon="solar:check-circle-bold"
                      width={15}
                      className="text-[#2E7D32] shrink-0 mt-0.5"
                    />
                    <div className="min-w-0 text-[10.5px] sm:text-[11px] 2xl:text-xs">
                      <strong className="font-bold text-slate-900">
                        Strong M365 &amp; SharePoint adoption
                      </strong>{" "}
                      (100% training, 227 active files)
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5 min-w-0">
                    <Icon
                      icon="solar:check-circle-bold"
                      width={15}
                      className="text-[#2E7D32] shrink-0 mt-0.5"
                    />
                    <div className="min-w-0 text-[10.5px] sm:text-[11px] 2xl:text-xs">
                      <strong className="font-bold text-slate-900">
                        Significant information hygiene
                      </strong>{" "}
                      (-91.9% folders, -94.6% trial files)
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5 min-w-0">
                    <Icon
                      icon="solar:check-circle-bold"
                      width={15}
                      className="text-[#2E7D32] shrink-0 mt-0.5"
                    />
                    <div className="min-w-0 text-[10.5px] sm:text-[11px] 2xl:text-xs">
                      <strong className="font-bold text-slate-900">
                        Governance &amp; access controls in place
                      </strong>{" "}
                      (0 "Everyone" grants; 0 folder exceptions)
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5 min-w-0">
                    <Icon
                      icon="solar:check-circle-bold"
                      width={15}
                      className="text-[#2E7D32] shrink-0 mt-0.5"
                    />
                    <div className="min-w-0 text-[10.5px] sm:text-[11px] 2xl:text-xs">
                      <strong className="font-bold text-slate-900">
                        Site owners and members trained{" "}
                        {data?.outcomes?.trainedStaff ?? 2}/
                        {data?.outcomes?.totalStaff ?? 2} (
                        {Math.round(
                          ((data?.outcomes?.trainedStaff ?? 2) /
                            (data?.outcomes?.totalStaff || 2)) *
                            100,
                        )}
                        %)
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Focus Areas & Next Actions (6 cols on md-lg, 4 cols on xl) */}
            <div className="col-span-12 md:col-span-6 xl:col-span-4 bg-[#FFFBF5] rounded-[14px] border border-[#FBE0B5] p-3 sm:p-3.5 2xl:p-4 flex flex-col justify-between overflow-hidden">
              <div>
                <div className="flex items-center justify-between mb-2.5 sm:mb-3">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <Icon
                      icon="solar:target-bold-duotone"
                      width={20}
                      className="text-[#F15A22] shrink-0"
                    />
                    <h3 className="text-xs sm:text-sm 2xl:text-base font-black text-[#000000] tracking-tight truncate">
                      Focus Areas &amp; Next Actions
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(true)}
                    className="text-xs text-[#F15A22] font-bold hover:underline cursor-pointer flex items-center gap-1 shrink-0 ml-1"
                  >
                    <Icon icon="lucide:pencil" width={12} />
                    <span>Edit</span>
                  </button>
                </div>

                <div className="space-y-2 sm:space-y-2.5 text-xs leading-relaxed">
                  {data?.needsAttention && data.needsAttention.length > 0 ? (
                    <>
                      {data.needsAttention.map((na: any) => {
                        const isCritical =
                          na.severity?.toLowerCase() === "critical";
                        const iconColor = isCritical
                          ? "text-[#D32F2F]"
                          : "text-[#F29705]";
                        const titleColor = isCritical
                          ? "text-[#D32F2F]"
                          : "text-[#F15A22]";
                        return (
                          <div
                            key={na.id}
                            className="flex items-start gap-2 min-w-0"
                          >
                            <Icon
                              icon="solar:danger-triangle-bold"
                              width={18}
                              className={`${iconColor} shrink-0 mt-0.5`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <strong
                                  className={`${titleColor} font-black text-[11px] sm:text-[11.5px] 2xl:text-xs truncate`}
                                >
                                  {na.title}
                                </strong>
                                <span
                                  className={`text-[8px] sm:text-[8.5px] font-extrabold uppercase px-1 rounded ${isCritical ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"} shrink-0`}
                                >
                                  {na.severity}
                                </span>
                              </div>
                              <p className="text-slate-700 mt-0.5 text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] leading-tight">
                                {na.issue}
                              </p>
                              {na.recommendation && (
                                <div className="mt-1 text-[9px] sm:text-[9.5px] 2xl:text-[10px] text-slate-800 bg-orange-50 border border-orange-200/70 rounded px-1.5 py-0.5 leading-snug">
                                  <span className="font-bold text-[#F15A22]">
                                    Action:
                                  </span>{" "}
                                  {na.recommendation}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {/* 3. Validate benefits Forward-looking Milestone */}
                      <div className="flex items-start gap-2 min-w-0 pt-0.5">
                        <Icon
                          icon="solar:info-circle-bold"
                          width={18}
                          className="text-[#1976D2] shrink-0 mt-0.5"
                        />
                        <div className="min-w-0">
                          <strong className="text-[#0D47A1] font-black text-[11px] sm:text-[11.5px] 2xl:text-xs block">
                            Validate benefits
                          </strong>
                          <p className="text-slate-700 mt-0.5 text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] leading-tight">
                            Test and confirm time savings, search efficiency and
                            sustained use through quarterly reviews.
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start gap-2 min-w-0">
                        <Icon
                          icon="solar:danger-triangle-bold"
                          width={18}
                          className="text-[#D32F2F] shrink-0 mt-0.5"
                        />
                        <div className="min-w-0">
                          <strong className="text-[#D32F2F] font-black text-[11px] sm:text-[11.5px] 2xl:text-xs block">
                            Version-control maturity &amp; OneDrive sync
                          </strong>
                          <p className="text-slate-700 mt-0.5 text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] leading-tight">
                            Increase use of version history, reduce
                            "v2/final/draft" habits (468 ➔ 607), and coach on
                            OneDrive sync vs. manual uploads.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 min-w-0">
                        <Icon
                          icon="solar:danger-triangle-bold"
                          width={18}
                          className="text-[#F29705] shrink-0 mt-0.5"
                        />
                        <div className="min-w-0">
                          <strong className="text-[#F15A22] font-black text-[11px] sm:text-[11.5px] 2xl:text-xs block">
                            Records &amp; security labelling
                          </strong>
                          <p className="text-slate-700 mt-0.5 text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] leading-tight">
                            Apply retention and sensitivity labels (0% labelled;
                            205 potentially sensitive files unlabelled).
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 min-w-0">
                        <Icon
                          icon="solar:info-circle-bold"
                          width={18}
                          className="text-[#1976D2] shrink-0 mt-0.5"
                        />
                        <div className="min-w-0">
                          <strong className="text-[#0D47A1] font-black text-[11px] sm:text-[11.5px] 2xl:text-xs block">
                            Validate benefits
                          </strong>
                          <p className="text-slate-700 mt-0.5 text-[10px] sm:text-[10.5px] 2xl:text-[11.5px] leading-tight">
                            Test and confirm time savings, search efficiency and
                            sustained use through quarterly reviews.
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Card 3: Benefits Scorecard (B1–B9) (Full 12 cols on md-lg, 5 cols on xl) */}
            <div className="col-span-12 xl:col-span-5 bg-white rounded-[14px] border border-slate-200/90 p-3 sm:p-3.5 2xl:p-4 shadow-2xs flex flex-col justify-between overflow-hidden">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <Icon
                      icon="solar:chart-2-bold"
                      width={17}
                      className="text-[#F15A22] shrink-0"
                    />
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#000000] tracking-tight truncate">
                      Benefits Scorecard{" "}
                      <span className="font-normal text-[9.5px] sm:text-[10px] text-slate-500 hidden sm:inline">
                        (KPI-Level RAG)
                      </span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded whitespace-nowrap">
                      <span className="text-[#1E824C]">
                        {activeSiteRag.green}G
                      </span>{" "}
                      •{" "}
                      <span className="text-[#B45309]">
                        {activeSiteRag.amber}A
                      </span>{" "}
                      •{" "}
                      <span className="text-[#B91C1C]">
                        {activeSiteRag.red}R
                      </span>
                    </span>
                    {isAuthorizedAdmin && (
                      <button
                        type="button"
                        onClick={() => openKpiManager("B1")}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-orange-50 hover:bg-orange-100 text-[#F15A22] border border-orange-200 text-[10px] font-bold transition cursor-pointer whitespace-nowrap"
                        title="Add (+), remove (-), edit KPIs or mark N/A per benefit"
                      >
                        <Icon icon="solar:pen-new-square-bold" width={12} />
                        <span>Edit KPIs (+/-)</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Table Headers */}
                <div className="grid grid-cols-12 text-[9px] sm:text-[9.5px] 2xl:text-[10px] font-black uppercase text-slate-500 pb-1 border-b border-slate-200">
                  <div className="col-span-7 flex items-center gap-1">
                    <span>Benefit (B1 – B9)</span>
                    <span className="text-[8px] font-normal text-slate-400 lowercase italic hidden sm:inline">
                      (click to expand KPIs)
                    </span>
                  </div>
                  <div className="col-span-2 text-center">KPIs</div>
                  <div className="col-span-3 text-right">RAG Summary</div>
                </div>

                {/* B1-B9 Rows with Click-to-Inspect Individual KPIs */}
                <div className="divide-y divide-slate-100 text-xs">
                  {activeScorecard.map((b: any) => {
                    const isExpanded = expandedDriver === b.driverId;
                    const drvKpis = Array.isArray(b.kpis) ? b.kpis : [];
                    const drvRag = computeKpiRagStats(drvKpis, "Auto");
                    return (
                      <div
                        key={b.driverId}
                        className="py-1.5 min-w-0 transition-colors"
                      >
                        <div
                          onClick={() =>
                            setExpandedDriver(isExpanded ? null : b.driverId)
                          }
                          className="grid grid-cols-12 items-center gap-1 cursor-pointer hover:bg-slate-50/80 rounded px-1 py-0.5"
                          title="Click to view individual KPIs, thresholds, and RAG status"
                        >
                          <div className="col-span-7 flex items-center gap-1 min-w-0">
                            <Icon
                              icon={
                                isExpanded
                                  ? "solar:alt-arrow-down-linear"
                                  : "solar:alt-arrow-right-linear"
                              }
                              width={11}
                              className="text-slate-400 shrink-0"
                            />
                            <span className="font-extrabold text-slate-900 shrink-0 text-[10.5px] sm:text-[11px]">
                              {b.driverId}
                            </span>
                            <span
                              className="text-slate-700 truncate font-medium text-[10px] sm:text-[10.5px] 2xl:text-[11px]"
                              title={b.name}
                            >
                              {b.name}
                            </span>
                          </div>

                          <div className="col-span-2 flex items-center justify-center">
                            <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded whitespace-nowrap">
                              {drvKpis.length} KPI
                              {drvKpis.length === 1 ? "" : "s"}
                            </span>
                          </div>

                          <div className="col-span-3 flex items-center justify-end gap-1 flex-wrap">
                            {drvRag.green > 0 && (
                              <span className="px-1.5 py-0.5 rounded text-[9.5px] font-extrabold bg-[#E8F8EE] text-[#1E824C] border border-[#A9DFBF]">
                                {drvRag.green}G
                              </span>
                            )}
                            {drvRag.amber > 0 && (
                              <span className="px-1.5 py-0.5 rounded text-[9.5px] font-extrabold bg-[#FFF9E6] text-[#B45309] border border-[#FAD7A0]">
                                {drvRag.amber}A
                              </span>
                            )}
                            {drvRag.red > 0 && (
                              <span className="px-1.5 py-0.5 rounded text-[9.5px] font-extrabold bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5]">
                                {drvRag.red}R
                              </span>
                            )}
                            {drvRag.grey > 0 && (
                              <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                                {drvRag.grey} Grey
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Expandable Individual KPIs Card */}
                        {isExpanded && (
                          <div className="mt-1 ml-3 mr-1 p-2.5 bg-slate-50 border border-slate-200 rounded-[8px] text-[10.5px] space-y-2 animate-in fade-in duration-150">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[10px]">
                                <Icon
                                  icon="solar:checklist-minimalistic-bold"
                                  width={13}
                                  className="text-[#F15A22]"
                                />
                                <span>
                                  Separate KPIs ({b.driverId}) —
                                  Threshold-Driven RAG
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {b.strategicPriority && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-orange-100 text-[#F15A22] border border-orange-200">
                                    {b.strategicPriority}
                                  </span>
                                )}
                                {isAuthorizedAdmin && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openKpiManager(b.driverId);
                                    }}
                                    className="px-2 py-0.5 rounded bg-white hover:bg-orange-50 text-[#F15A22] border border-orange-200 text-[9px] font-bold cursor-pointer"
                                  >
                                    +/- Edit
                                  </button>
                                )}
                              </div>
                            </div>

                            {drvKpis.length > 0 ? (
                              <div className="space-y-1.5">
                                {drvKpis.map((k: any, kIdx: number) => (
                                  <div
                                    key={k.kpiId || kIdx}
                                    className="bg-white border border-slate-200/80 rounded-[6px] p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold text-slate-900 text-[10.5px]">
                                          {k.name}
                                        </span>
                                        <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 text-[8.5px] font-bold uppercase">
                                          {k.source ||
                                            k.category ||
                                            "Technical"}
                                        </span>
                                      </div>
                                      <div className="text-[9.5px] text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-2">
                                        {k.baseline &&
                                          k.baseline !== "n/a" &&
                                          k.baseline !== "-" && (
                                            <span>
                                              Baseline:{" "}
                                              <strong className="text-slate-700">
                                                {k.baseline}
                                              </strong>{" "}
                                              ➔
                                            </span>
                                          )}
                                        <span>
                                          Current:{" "}
                                          <strong className="text-slate-900">
                                            {k.actualValue || "—"}
                                          </strong>
                                        </span>
                                        {k.variance &&
                                          k.variance !== "n/a" &&
                                          k.variance !== "-" && (
                                            <span className="font-bold text-[#F15A22]">
                                              ({k.variance})
                                            </span>
                                          )}
                                        {k.thresholdRule && (
                                          <span className="text-slate-400">
                                            • Target: {k.thresholdRule}
                                          </span>
                                        )}
                                      </div>
                                      {k.description && (
                                        <p className="text-[9.5px] text-slate-500 leading-snug mt-0.5">
                                          {k.description}
                                        </p>
                                      )}
                                    </div>
                                    <div className="shrink-0">
                                      {renderRagPill(k.ragStatus)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-slate-500 italic">
                                No individual KPIs added yet. Click +/- Edit to
                                add KPIs.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* =========================================================================
            6. PROGRAM GOVERNANCE & OCM GUIDANCE (COLLAPSIBLE DRAWER)
            ========================================================================= */}
          <div className="border-t border-slate-200/90 pt-3">
            <button
              type="button"
              onClick={() => setShowGovernance(!showGovernance)}
              className="flex items-center justify-between w-full text-left text-xs font-bold text-slate-700 hover:text-slate-900 p-2 rounded-[8px] hover:bg-slate-50 transition cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Icon
                  icon="solar:users-group-rounded-bold-duotone"
                  width={18}
                  className="text-[#F15A22]"
                />
                <span className="text-xs sm:text-[13px] font-extrabold text-[#000000]">
                  Program Governance, Stakeholders &amp; OCM Change Guidance
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-slate-500 font-semibold">
                <span>{showGovernance ? "Hide Details" : "Show Details"}</span>
                <Icon
                  icon={
                    showGovernance
                      ? "solar:alt-arrow-up-linear"
                      : "solar:alt-arrow-down-linear"
                  }
                  width={14}
                />
              </div>
            </button>

            {showGovernance && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-2.5 p-3.5 bg-slate-50/70 rounded-[12px] border border-slate-200/80 animate-in fade-in duration-200">
                {/* Stakeholders List */}
                <div className="space-y-2">
                  <h4 className="text-[11.5px] font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Icon
                      icon="solar:shield-user-bold"
                      width={14}
                      className="text-[#F15A22]"
                    />
                    Executive Steering &amp; Leadership Roles
                  </h4>
                  <div className="space-y-1.5 text-xs">
                    {(data?.stakeholders || []).map((s: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between bg-white p-2 rounded-[8px] border border-slate-200 shadow-2xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900 text-[11px] sm:text-xs">
                            {s.name}
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium">
                            {s.role}
                          </div>
                        </div>
                        {s.email && (
                          <span className="text-[9.5px] text-[#F15A22] font-semibold bg-orange-50 px-1.5 py-0.5 rounded">
                            {s.email}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* OCM Coaching Tips */}
                <div className="space-y-2">
                  <h4 className="text-[11.5px] font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Icon
                      icon="solar:lightbulb-bolt-bold"
                      width={14}
                      className="text-[#F15A22]"
                    />
                    OCM Change &amp; Adoption Guidance
                  </h4>
                  <div className="space-y-1.5 text-xs">
                    {(data?.coachingTips || []).map((tip: any, idx: number) => (
                      <div
                        key={idx}
                        className="bg-white p-2.5 rounded-[8px] border border-slate-200 shadow-2xs"
                      >
                        <div className="font-bold text-slate-900 text-[11px] sm:text-xs text-[#F15A22]">
                          • {tip.title}
                        </div>
                        <p className="text-[10.5px] text-slate-600 mt-0.5 leading-snug">
                          {tip.tip}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: BENEFITS MAP & PROGRAM ROLL-UP DASHBOARD (STRATEGIC PRIORITIES & BUDGET)
          ========================================================================= */}
      {activeView === "BENEFITS_MAP" &&
        (() => {
          const scorecardDrivers = activeScorecard || [];
          const computePriorityGroup = (
            prioName: string,
            defaultIds: string[],
            fallbackTot: number,
            fallbackAvg: number,
          ) => {
            const matched = scorecardDrivers.filter(
              (d: any) =>
                (d.strategicPriority || "").toLowerCase() ===
                prioName.toLowerCase(),
            );
            if (matched.length > 0) {
              const total = matched.reduce(
                (acc: number, d: any) => acc + (Number(d.score) || 0),
                0,
              );
              const avg = total / matched.length;
              return {
                priority: prioName,
                total: Number(total.toFixed(1)),
                max: matched.length * 5,
                avg: Number(avg.toFixed(1)),
                pct: Math.round((avg / 5.0) * 100),
                count: matched.length,
                driverIds: matched.map((m: any) => m.driverId),
                drivers: matched,
              };
            }
            return {
              priority: prioName,
              total: fallbackTot,
              max: defaultIds.length * 5,
              avg: fallbackAvg,
              pct: Math.round((fallbackAvg / 5.0) * 100),
              count: defaultIds.length,
              driverIds: defaultIds,
              drivers: [],
            };
          };

          const humanCap = computePriorityGroup(
            "Human Capacity",
            ["B1", "B4", "B6", "B8"],
            16.0,
            4.0,
          );
          const techUtil = computePriorityGroup(
            "Technology Utilization",
            ["B2", "B5", "B7"],
            11.4,
            3.8,
          );
          const campusDev = computePriorityGroup(
            "Campus Development",
            ["B3", "B9"],
            7.9,
            4.0,
          );
          const priorityGroups = [
            {
              ...humanCap,
              icon: "solar:users-group-two-rounded-bold-duotone",
              color: "#F15A22",
              badgeBg: "bg-orange-50 text-[#F15A22] border-orange-200",
            },
            {
              ...techUtil,
              icon: "solar:cpu-bolt-bold-duotone",
              color: "#F29705",
              badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
            },
            {
              ...campusDev,
              icon: "solar:buildings-2-bold-duotone",
              color: "#1E824C",
              badgeBg: "bg-emerald-50 text-[#1E824C] border-emerald-200",
            },
          ];

          const mapRows = [
            {
              priority: "Human Capacity",
              id: "B1",
              name: "Improved collaboration and productivity",
              score: 4.2,
              kpis: "Employee-rated collaboration effectiveness (1–5) • Reduction in duplicate copies • Evidence of shared-file collaboration",
            },
            {
              priority: "Human Capacity",
              id: "B4",
              name: "Enable remote work and mobility",
              score: 3.6,
              kpis: "Hybrid/remote-work confidence score (1–5)",
            },
            {
              priority: "Human Capacity",
              id: "B6",
              name: "Streamlined processes",
              score: 3.7,
              kpis: "Staff-confirmed reduced rework and time to locate, collaborate on and share files",
            },
            {
              priority: "Human Capacity",
              id: "B8",
              name: "Improved adoption",
              score: 4.5,
              kpis: "% of target users active in approved workspaces • Storage-choice knowledge check • Secure and consistent sharing",
            },
            {
              priority: "Technology Utilization",
              id: "B2",
              name: "Enhanced data security and compliance",
              score: 3.8,
              kpis: "% of assessed sites passing access/retention review; excess-grant exceptions; label coverage • Remediation of material security breaches",
            },
            {
              priority: "Technology Utilization",
              id: "B5",
              name: "Improved decision-making and business intelligence",
              score: 4.1,
              kpis: "File-findability score (1–5) • Representative document-retrieval tasks and time to locate",
            },
            {
              priority: "Technology Utilization",
              id: "B7",
              name: "Standardization",
              score: 3.5,
              kpis: "% of assessed sites meeting approved IA/metadata conventions • Non-compliant naming/path findings fixed • User-rated metadata usefulness",
            },
            {
              priority: "Campus Development",
              id: "B3",
              name: "Simplified IT management",
              score: 4.0,
              kpis: "Little to no legacy-drive dependence • Reduced recurring file/access tickets • Confirmed operational ownership and site owner training",
            },
            {
              priority: "Campus Development",
              id: "B9",
              name: "Cost savings",
              score: 3.9,
              kpis: "Annual legacy storage/infrastructure/support savings ($) • Net of ongoing costs • Retirement evidence",
            },
          ].map((r) => {
            const live = scorecardDrivers.find((d: any) => d.driverId === r.id);
            return {
              ...r,
              score: live ? Number(live.score) : r.score,
              priority: live?.strategicPriority || r.priority,
              kpis: live?.measurableKpis || r.kpis,
              status: live?.status || "On Track",
            };
          });

          const budgetRows = data?.programRollup?.budget || [
            {
              fundType: "Operating (FY27)",
              baseline: "$9,352",
              ytd: "$7,862",
              etc: "$1,490",
              eac: "$9,352",
              variance: "0%",
            },
            {
              fundType: "Capital (FY27)",
              baseline: "$1,481,566",
              ytd: "$604,571",
              etc: "$763,194",
              eac: "$1,367,765",
              variance: "8%",
            },
            {
              fundType: "TOTAL",
              baseline: "$1,490,918",
              ytd: "$612,433",
              etc: "$764,684",
              eac: "$1,377,117",
              variance: "8%",
            },
          ];

          const ps =
            isEditingProgramSlide && programSlideDraft
              ? programSlideDraft
              : buildProgramSlideDefaults(data);

          const activeBudgetRows =
            isEditingProgramSlide && Array.isArray(ps.budget)
              ? ps.budget
              : budgetRows;

          const priorityBrandMeta: Record<
            string,
            { headerBg: string; ringColor: string; icon: string }
          > = {
            "Human Capacity": {
              headerBg: "bg-[#F15A22]",
              ringColor: "#F15A22",
              icon: "solar:users-group-rounded-bold-duotone",
            },
            "Technology Utilization": {
              headerBg: "bg-[#F29705]",
              ringColor: "#F29705",
              icon: "solar:laptop-bold-duotone",
            },
            "Campus Development": {
              headerBg: "bg-[#6D6E70]",
              ringColor: "#6D6E70",
              icon: "solar:buildings-2-bold-duotone",
            },
          };

          const evidenceIcons = [
            "solar:folder-with-files-bold-duotone",
            "solar:documents-bold-duotone",
            "solar:database-bold-duotone",
            "solar:square-academic-cap-bold-duotone",
          ];

          const updateDraftField = (field: string, value: string | number) => {
            setProgramSlideDraft((prev: any) => ({
              ...(prev || buildProgramSlideDefaults(data)),
              [field]: value,
            }));
          };

          const updateDraftEvidence = (
            idx: number,
            key: "title" | "description",
            value: string,
          ) => {
            setProgramSlideDraft((prev: any) => {
              const base = prev || buildProgramSlideDefaults(data);
              const nextEv = [...(base.earlyEvidence || [])];
              nextEv[idx] = { ...(nextEv[idx] || {}), [key]: value };
              return { ...base, earlyEvidence: nextEv };
            });
          };

          const updateDraftBudget = (
            idx: number,
            key: "fundType" | "baseline" | "ytd" | "etc" | "eac" | "variance",
            value: string,
          ) => {
            setProgramSlideDraft((prev: any) => {
              const base = prev || buildProgramSlideDefaults(data);
              const nextBudget = [...(base.budget || [])];
              nextBudget[idx] = { ...(nextBudget[idx] || {}), [key]: value };
              return { ...base, budget: nextBudget };
            });
          };

          return (
            <div className="bg-white rounded-[16px] border border-slate-200 shadow-sm p-4 sm:p-6 space-y-6">
              {/* Top Action Bar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-3.5 border-b border-slate-200 gap-3">
                <div>
                  <h2 className="text-base sm:text-lg md:text-xl font-black text-[#000000] tracking-tight flex items-center gap-2">
                    <Icon
                      icon="solar:pie-chart-2-bold-duotone"
                      width={22}
                      className="text-[#F15A22]"
                    />
                    Program Executive Benefits Summary &amp; Benefits Map
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Executive storytelling view — edit narrative, KPIs, and
                    evidence directly below before exporting to PowerPoint
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {isAuthorizedAdmin && (
                    <>
                      {isEditingProgramSlide ? (
                        <>
                          <button
                            type="button"
                            onClick={handleSaveProgramSlide}
                            disabled={savingProgramSlide}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#F15A22] hover:bg-[#d94d1a] text-white text-xs font-bold rounded-[8px] transition cursor-pointer disabled:opacity-60 shadow-xs whitespace-nowrap"
                          >
                            <Icon
                              icon={
                                savingProgramSlide
                                  ? "eos-icons:loading"
                                  : "solar:diskette-bold"
                              }
                              width={15}
                            />
                            <span>
                              {savingProgramSlide
                                ? "Saving..."
                                : "Save & Sync to PPTX"}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingProgramSlide(false)}
                            disabled={savingProgramSlide}
                            className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-[8px] transition cursor-pointer whitespace-nowrap"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={handleToggleProgramSlideEdit}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#F15A22] border border-orange-200 text-xs font-bold rounded-[8px] transition cursor-pointer whitespace-nowrap"
                          title="Edit all text, KPIs, Early Evidence, and Opportunity content directly on this slide before exporting"
                        >
                          <Icon icon="solar:pen-new-square-bold" width={15} />
                          <span>Edit Dashboard &amp; Figures</span>
                        </button>
                      )}
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleExportProgramPptx}
                    disabled={exportingProgPptx}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-[8px] transition cursor-pointer disabled:opacity-60 shadow-2xs whitespace-nowrap"
                    title="Download Dynamic 2-Slide Program Benefits Roll-Up Presentation (.pptx)"
                  >
                    <Icon
                      icon={
                        exportingProgPptx
                          ? "eos-icons:loading"
                          : "solar:presentation-graph-bold"
                      }
                      width={15}
                      className="text-[#FCB511]"
                    />
                    <span>
                      {exportingProgPptx
                        ? "Generating..."
                        : "Program Roll-Up Deck (.pptx)"}
                    </span>
                  </button>
                </div>
              </div>

              {isEditingProgramSlide && (
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-[10px] bg-orange-50 border border-[#F15A22]/40 text-xs text-[#000000]">
                  <span className="flex items-center gap-2 font-semibold">
                    <Icon
                      icon="solar:pen-bold-duotone"
                      width={16}
                      className="text-[#F15A22] shrink-0"
                    />
                    Inline Slide Editor active — update any highlighted field
                    below, then click{" "}
                    <strong className="text-[#F15A22]">
                      Save &amp; Sync to PPTX
                    </strong>
                    . Donut rings update automatically from live B1–B9 scores.
                  </span>
                </div>
              )}

              {/* ===============================================================
                  1. REDESIGNED EXECUTIVE PROGRAM BENEFITS CANVAS (LANGARA BRANDED)
                  =============================================================== */}
              <div className="relative overflow-hidden rounded-[16px] border border-slate-200 bg-white shadow-md p-4 sm:p-6 space-y-4">
                {/* Top-Right Langara Diagonal Geometric Accent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden sm:flex absolute top-0 right-0 h-20 w-44 overflow-hidden justify-end"
                >
                  <div className="w-8 h-28 bg-[#FBE0B5] -skew-x-[24deg] -mt-2 mr-1" />
                  <div className="w-10 h-28 bg-[#F29705] -skew-x-[24deg] -mt-2 mr-1" />
                  <div className="w-14 h-28 bg-[#F15A22] -skew-x-[24deg] -mt-2 -mr-4" />
                </div>

                {/* A. EXECUTIVE HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pr-0 sm:pr-36">
                  <div className="flex items-center gap-3 shrink-0">
                    <img
                      src="/static/img/langara-logo.png"
                      alt="Langara College"
                      className="h-10 sm:h-11 w-auto object-contain"
                    />
                    <span className="hidden sm:block w-[2px] h-11 bg-[#F15A22]/70 rounded-full" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    {isEditingProgramSlide ? (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={ps.programTitle}
                          onChange={(e) =>
                            updateDraftField("programTitle", e.target.value)
                          }
                          className="w-full text-base sm:text-lg font-black text-black bg-orange-50/60 border border-[#F15A22]/40 rounded px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                          style={{ fontFamily: "Cambria, Georgia, serif" }}
                        />
                        <input
                          type="text"
                          value={ps.programSubtitle}
                          onChange={(e) =>
                            updateDraftField("programSubtitle", e.target.value)
                          }
                          className="w-full text-xs sm:text-sm font-bold text-slate-800 bg-orange-50/60 border border-[#F15A22]/40 rounded px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={ps.summaryLabel}
                            onChange={(e) =>
                              updateDraftField("summaryLabel", e.target.value)
                            }
                            className="text-[11px] font-semibold text-slate-600 bg-orange-50/60 border border-[#F15A22]/40 rounded px-2 py-0.5 w-48 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                          />
                          <span className="text-[11px] text-slate-400">
                            | Reporting date:
                          </span>
                          <input
                            type="text"
                            value={ps.reportingDate}
                            onChange={(e) =>
                              updateDraftField("reportingDate", e.target.value)
                            }
                            className="text-[11px] font-semibold text-slate-600 bg-orange-50/60 border border-[#F15A22]/40 rounded px-2 py-0.5 w-40 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3
                          className="text-lg sm:text-xl md:text-2xl font-black text-[#000000] leading-tight"
                          style={{ fontFamily: "Cambria, Georgia, serif" }}
                        >
                          {ps.programTitle}
                        </h3>
                        <p className="text-xs sm:text-sm font-bold text-slate-800">
                          {ps.programSubtitle}
                        </p>
                        <p className="text-[11px] font-medium text-[#6D6E70]">
                          {ps.summaryLabel} &nbsp;|&nbsp; Reporting date:{" "}
                          {ps.reportingDate}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* B. EXECUTIVE NARRATIVE CALLOUT BANNER */}
                <div className="flex items-stretch rounded-[12px] border border-[#FBE0B5] bg-[#FFF7ED] overflow-hidden shadow-2xs">
                  <div className="w-14 sm:w-16 shrink-0 bg-[#F15A22] flex items-center justify-center text-white">
                    <Icon icon="solar:target-bold-duotone" width={28} />
                  </div>
                  <div className="p-3 sm:px-4 sm:py-3 flex-1 flex items-center">
                    {isEditingProgramSlide ? (
                      <textarea
                        rows={2}
                        value={ps.executiveNarrative}
                        onChange={(e) =>
                          updateDraftField("executiveNarrative", e.target.value)
                        }
                        className="w-full text-xs sm:text-[13px] font-bold text-slate-900 bg-white border border-[#F15A22]/40 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                      />
                    ) : (
                      <p className="text-xs sm:text-[13.5px] font-bold text-slate-900 leading-snug">
                        {ps.executiveNarrative}
                      </p>
                    )}
                  </div>
                </div>

                {/* C. THREE KPI SUMMARY CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {[
                    {
                      labelKey: "investmentLabel",
                      valKey: "investmentValue",
                      subKey: "investmentSubtext",
                      icon: "solar:dollar-minimalistic-bold-duotone",
                      accent: "text-[#F15A22]",
                      bg: "bg-[#FFF7ED] border-[#FBE0B5]",
                    },
                    {
                      labelKey: "deliveryLabel",
                      valKey: "deliveryValue",
                      subKey: "deliverySubtext",
                      icon: "solar:laptop-minimalistic-bold-duotone",
                      accent: "text-[#F29705]",
                      bg: "bg-[#FFF7ED] border-[#FBE0B5]",
                    },
                    {
                      labelKey: "forecastLabel",
                      valKey: "forecastValue",
                      subKey: "forecastSubtext",
                      icon: "solar:graph-up-bold-duotone",
                      accent: "text-[#F15A22]",
                      bg: "bg-[#FFF7ED] border-[#FBE0B5]",
                    },
                  ].map((kpi) => (
                    <div
                      key={kpi.valKey}
                      className="rounded-[12px] border border-slate-200 bg-white p-3.5 flex items-center gap-3.5 shadow-2xs"
                    >
                      <div
                        className={`w-12 h-12 rounded-[10px] border ${kpi.bg} flex items-center justify-center shrink-0`}
                      >
                        <Icon
                          icon={kpi.icon}
                          width={26}
                          className={kpi.accent}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        {isEditingProgramSlide ? (
                          <div className="space-y-1">
                            <input
                              type="text"
                              value={ps[kpi.labelKey]}
                              onChange={(e) =>
                                updateDraftField(kpi.labelKey, e.target.value)
                              }
                              className="w-full text-[11px] font-bold text-[#6D6E70] bg-orange-50/60 border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={ps[kpi.valKey]}
                              onChange={(e) =>
                                updateDraftField(kpi.valKey, e.target.value)
                              }
                              className="w-full text-lg font-black text-black bg-orange-50/60 border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                              style={{ fontFamily: "Cambria, Georgia, serif" }}
                            />
                            <input
                              type="text"
                              value={ps[kpi.subKey]}
                              onChange={(e) =>
                                updateDraftField(kpi.subKey, e.target.value)
                              }
                              className="w-full text-[10.5px] text-[#6D6E70] bg-orange-50/60 border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                            />
                          </div>
                        ) : (
                          <>
                            <div className="text-[11px] font-bold text-[#6D6E70]">
                              {ps[kpi.labelKey]}
                            </div>
                            <div
                              className="text-xl sm:text-2xl font-black text-[#000000] leading-tight"
                              style={{ fontFamily: "Cambria, Georgia, serif" }}
                            >
                              {ps[kpi.valKey]}
                            </div>
                            <div className="text-[10.5px] text-[#6D6E70] leading-snug mt-0.5">
                              {ps[kpi.subKey]}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* D. SECTION DIVIDER BANNER: PROGRESS TO FULL REALIZATION */}
                <div className="rounded-[8px] bg-gradient-to-r from-[#FFF7ED] via-[#FBE0B5]/40 to-[#FFF7ED] border-b-2 border-[#F15A22] px-3.5 py-2 flex flex-wrap items-center gap-2">
                  <span
                    className="text-sm sm:text-base font-black text-[#F15A22]"
                    style={{ fontFamily: "Cambria, Georgia, serif" }}
                  >
                    Langara College
                  </span>
                  <span className="text-slate-400 font-light">|</span>
                  {isEditingProgramSlide ? (
                    <input
                      type="text"
                      value={ps.realizationSectionTitle}
                      onChange={(e) =>
                        updateDraftField(
                          "realizationSectionTitle",
                          e.target.value,
                        )
                      }
                      className="flex-1 min-w-[220px] text-sm sm:text-base font-black text-black bg-white border border-[#F15A22]/40 rounded px-2 py-0.5 focus:outline-none"
                      style={{ fontFamily: "Cambria, Georgia, serif" }}
                    />
                  ) : (
                    <span
                      className="text-sm sm:text-base font-black text-[#000000]"
                      style={{ fontFamily: "Cambria, Georgia, serif" }}
                    >
                      {ps.realizationSectionTitle}
                    </span>
                  )}
                </div>

                {/* E. FOUR KPI-LEVEL RAG DISTRIBUTION CARDS (GREEN / AMBER / RED COUNTS — NO BLENDED AVERAGES) */}
                <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-3.5">
                  {priorityGroups.map((pg) => {
                    const meta = priorityBrandMeta[pg.priority] || {
                      headerBg: "bg-[#F15A22]",
                      ringColor: "#F15A22",
                      icon: "solar:chart-bold-duotone",
                    };
                    const prioDrivers = activeScorecard.filter(
                      (d: any) =>
                        (d.strategicPriority || "").toLowerCase() ===
                        pg.priority.toLowerCase(),
                    );
                    const prioKpis = prioDrivers.flatMap(
                      (d: any) => d.kpis || [],
                    );
                    const prRag = computeKpiRagStats(prioKpis, "Auto");
                    const C = 238.76;
                    const qTot = prRag.quantifiedTotal || 1;
                    const gLen = (prRag.green / qTot) * C;
                    const aLen = (prRag.amber / qTot) * C;
                    const rLen = (prRag.red / qTot) * C;
                    return (
                      <div
                        key={pg.priority}
                        className="rounded-[12px] border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col"
                      >
                        {/* Colored Card Header */}
                        <div
                          className={`${meta.headerBg} text-white px-3 py-2 flex items-center justify-between gap-2`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Icon
                              icon={meta.icon}
                              width={16}
                              className="shrink-0"
                            />
                            <span
                              className="text-xs font-black leading-tight"
                              style={{ fontFamily: "Cambria, Georgia, serif" }}
                            >
                              {pg.priority}
                            </span>
                          </div>
                          <span className="text-[9.5px] font-bold leading-tight text-right shrink-0 opacity-95">
                            {pg.driverIds.join(", ")}
                          </span>
                        </div>

                        {/* 3-Segment RAG Donut + Green / Amber / Red Counts */}
                        <div className="p-3 flex items-center gap-3 flex-1">
                          <div className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center">
                            <svg
                              viewBox="0 0 100 100"
                              className="w-full h-full rotate-[-90deg]"
                            >
                              <circle
                                cx="50"
                                cy="50"
                                r="38"
                                stroke="#E5E7EB"
                                strokeWidth="11"
                                fill="transparent"
                              />
                              {prRag.green > 0 && (
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="38"
                                  stroke="#1E824C"
                                  strokeWidth="11"
                                  strokeDasharray={`${gLen} ${C}`}
                                  strokeDashoffset={0}
                                  fill="transparent"
                                />
                              )}
                              {prRag.amber > 0 && (
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="38"
                                  stroke="#F29705"
                                  strokeWidth="11"
                                  strokeDasharray={`${aLen} ${C}`}
                                  strokeDashoffset={-gLen}
                                  fill="transparent"
                                />
                              )}
                              {prRag.red > 0 && (
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="38"
                                  stroke="#D9534F"
                                  strokeWidth="11"
                                  strokeDasharray={`${rLen} ${C}`}
                                  strokeDashoffset={-(gLen + aLen)}
                                  fill="transparent"
                                />
                              )}
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                              <span
                                className="text-base font-black text-black leading-none"
                                style={{
                                  fontFamily: "Cambria, Georgia, serif",
                                }}
                              >
                                {prRag.greenPct}%
                              </span>
                              <span className="text-[8.5px] font-semibold text-[#6D6E70] mt-0.5">
                                KPIs Green
                              </span>
                            </div>
                          </div>

                          <div className="flex-1 min-w-0 rounded-[8px] bg-slate-50 border border-slate-100 p-2 space-y-1 text-[11px] font-bold">
                            <div className="flex items-center justify-between text-[#1E824C]">
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-[#1E824C]" />
                                Green
                              </span>
                              <span>{prRag.green}</span>
                            </div>
                            <div className="flex items-center justify-between text-[#B45309]">
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-[#F29705]" />
                                Amber
                              </span>
                              <span>{prRag.amber}</span>
                            </div>
                            <div className="flex items-center justify-between text-[#B91C1C]">
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-[#D9534F]" />
                                Red
                              </span>
                              <span>{prRag.red}</span>
                            </div>
                            <div className="pt-1 border-t border-slate-200/80 text-[9.5px] font-semibold text-slate-500 flex items-center justify-between">
                              <span>Grey (Excl.)</span>
                              <span>{prRag.grey}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* 4th Card: Overall LCP Benefits Health (KPI RAG + Site RAG Counts) */}
                  {(() => {
                    const C = 238.76;
                    const qTot = activeSiteRag.quantifiedTotal || 1;
                    const gLen = (activeSiteRag.green / qTot) * C;
                    const aLen = (activeSiteRag.amber / qTot) * C;
                    const rLen = (activeSiteRag.red / qTot) * C;
                    const sCounts = data?.programSiteRagCounts || {
                      green: 1,
                      amber: 0,
                      red: 0,
                      total: 1,
                    };
                    return (
                      <div className="rounded-[12px] border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col">
                        <div className="bg-[#1F2937] text-white px-3 py-2 flex items-center justify-between gap-2">
                          <span
                            className="text-xs font-black tracking-tight"
                            style={{ fontFamily: "Cambria, Georgia, serif" }}
                          >
                            Overall LCP Benefits Health
                          </span>
                          <span className="text-[9.5px] font-bold opacity-90 shrink-0">
                            {sCounts.total}{" "}
                            {sCounts.total === 1 ? "Site" : "Sites"}:{" "}
                            {sCounts.green}G • {sCounts.amber}A • {sCounts.red}R
                          </span>
                        </div>
                        <div className="p-3 flex items-center justify-between gap-2.5 flex-1">
                          <div className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center">
                            <svg
                              viewBox="0 0 100 100"
                              className="w-full h-full rotate-[-90deg]"
                            >
                              <circle
                                cx="50"
                                cy="50"
                                r="38"
                                stroke="#E5E7EB"
                                strokeWidth="11"
                                fill="transparent"
                              />
                              {activeSiteRag.green > 0 && (
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="38"
                                  stroke="#1E824C"
                                  strokeWidth="11"
                                  strokeDasharray={`${gLen} ${C}`}
                                  strokeDashoffset={0}
                                  fill="transparent"
                                />
                              )}
                              {activeSiteRag.amber > 0 && (
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="38"
                                  stroke="#F29705"
                                  strokeWidth="11"
                                  strokeDasharray={`${aLen} ${C}`}
                                  strokeDashoffset={-gLen}
                                  fill="transparent"
                                />
                              )}
                              {activeSiteRag.red > 0 && (
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="38"
                                  stroke="#D9534F"
                                  strokeWidth="11"
                                  strokeDasharray={`${rLen} ${C}`}
                                  strokeDashoffset={-(gLen + aLen)}
                                  fill="transparent"
                                />
                              )}
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                              <span
                                className="text-base font-black text-black leading-none"
                                style={{
                                  fontFamily: "Cambria, Georgia, serif",
                                }}
                              >
                                {activeSiteRag.greenPct}%
                              </span>
                              <span className="text-[8.5px] font-semibold text-[#6D6E70] mt-0.5">
                                KPIs Green
                              </span>
                            </div>
                          </div>

                          <div className="flex-1 rounded-[10px] bg-[#FFF7ED] border border-[#FBE0B5] p-2.5 space-y-1 text-[11px] font-bold">
                            <div className="flex items-center justify-between text-[#1E824C]">
                              <span>● Green</span>
                              <span>{activeSiteRag.green}</span>
                            </div>
                            <div className="flex items-center justify-between text-[#B45309]">
                              <span>● Amber</span>
                              <span>{activeSiteRag.amber}</span>
                            </div>
                            <div className="flex items-center justify-between text-[#B91C1C]">
                              <span>● Red</span>
                              <span>{activeSiteRag.red}</span>
                            </div>
                            <div className="pt-1 border-t border-[#FBE0B5] flex items-center justify-between text-[9.5px] text-slate-700">
                              <span>Site RAG:</span>
                              {renderRagPill(activeSiteRag.effectiveRag)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* F. BOTTOM ROW: EARLY EVIDENCE (LEFT) + NEXT VALUE OPPORTUNITY (RIGHT) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
                  {/* Left 8 cols: Early Evidence of Organizational Value */}
                  <div className="lg:col-span-8 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-1 h-5 bg-[#F15A22] rounded-full" />
                      {isEditingProgramSlide ? (
                        <input
                          type="text"
                          value={ps.earlyEvidenceTitle}
                          onChange={(e) =>
                            updateDraftField(
                              "earlyEvidenceTitle",
                              e.target.value,
                            )
                          }
                          className="flex-1 text-sm font-black text-black bg-orange-50/60 border border-[#F15A22]/40 rounded px-2 py-0.5 focus:outline-none"
                          style={{ fontFamily: "Cambria, Georgia, serif" }}
                        />
                      ) : (
                        <h4
                          className="text-sm sm:text-base font-black text-[#000000]"
                          style={{ fontFamily: "Cambria, Georgia, serif" }}
                        >
                          {ps.earlyEvidenceTitle}
                        </h4>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                      {(ps.earlyEvidence || [])
                        .slice(0, 4)
                        .map((ev: any, idx: number) => (
                          <div
                            key={idx}
                            className="rounded-[10px] border border-slate-200 bg-white p-2.5 shadow-2xs border-t-2 border-t-[#F15A22] flex flex-col gap-1.5"
                          >
                            <div className="flex items-center gap-1.5 text-[#F15A22]">
                              <Icon
                                icon={evidenceIcons[idx] || evidenceIcons[0]}
                                width={18}
                              />
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6D6E70]">
                                Evidence {idx + 1}
                              </span>
                            </div>
                            {isEditingProgramSlide ? (
                              <div className="space-y-1">
                                <input
                                  type="text"
                                  value={ev.title}
                                  onChange={(e) =>
                                    updateDraftEvidence(
                                      idx,
                                      "title",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full text-[11px] font-bold text-black bg-orange-50/60 border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                                />
                                <textarea
                                  rows={2}
                                  value={ev.description}
                                  onChange={(e) =>
                                    updateDraftEvidence(
                                      idx,
                                      "description",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full text-[10.5px] text-slate-600 bg-orange-50/60 border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                                />
                              </div>
                            ) : (
                              <p className="text-[11px] leading-snug text-slate-700">
                                <strong className="text-[#000000] font-extrabold">
                                  {ev.title}
                                </strong>{" "}
                                {ev.description}
                              </p>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Right 4 cols: Next Value Opportunity */}
                  <div className="lg:col-span-4 rounded-[12px] border border-[#FBE0B5] bg-[#FFF7ED] border-l-4 border-l-[#F15A22] p-3.5 flex flex-col justify-center space-y-2 shadow-2xs">
                    <div className="flex items-center gap-1.5">
                      <Icon
                        icon="solar:double-alt-arrow-right-bold"
                        width={20}
                        className="text-[#F15A22] shrink-0"
                      />
                      {isEditingProgramSlide ? (
                        <input
                          type="text"
                          value={ps.nextOpportunityTitle}
                          onChange={(e) =>
                            updateDraftField(
                              "nextOpportunityTitle",
                              e.target.value,
                            )
                          }
                          className="flex-1 text-sm font-black text-black bg-white border border-[#F15A22]/40 rounded px-2 py-0.5 focus:outline-none"
                          style={{ fontFamily: "Cambria, Georgia, serif" }}
                        />
                      ) : (
                        <h4
                          className="text-sm sm:text-base font-black text-[#000000]"
                          style={{ fontFamily: "Cambria, Georgia, serif" }}
                        >
                          {ps.nextOpportunityTitle}
                        </h4>
                      )}
                    </div>
                    {isEditingProgramSlide ? (
                      <textarea
                        rows={3}
                        value={ps.nextOpportunityText}
                        onChange={(e) =>
                          updateDraftField(
                            "nextOpportunityText",
                            e.target.value,
                          )
                        }
                        className="w-full text-xs text-slate-800 bg-white border border-[#F15A22]/40 rounded px-2 py-1.5 focus:outline-none"
                      />
                    ) : (
                      <p className="text-xs text-slate-800 leading-relaxed font-medium">
                        {ps.nextOpportunityText}
                      </p>
                    )}
                  </div>
                </div>

                {/* G. FOOTER */}
                <div className="pt-2.5 border-t border-[#F15A22]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                  {isEditingProgramSlide ? (
                    <input
                      type="text"
                      value={ps.footerNote}
                      onChange={(e) =>
                        updateDraftField("footerNote", e.target.value)
                      }
                      className="flex-1 italic text-[#6D6E70] bg-orange-50/60 border border-[#F15A22]/40 rounded px-2 py-0.5 focus:outline-none"
                    />
                  ) : (
                    <span className="italic text-[#6D6E70]">
                      {ps.footerNote}
                    </span>
                  )}

                  {isEditingProgramSlide ? (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className="font-bold text-slate-700">Sponsor:</span>
                      <input
                        type="text"
                        value={ps.programSponsor}
                        onChange={(e) =>
                          updateDraftField("programSponsor", e.target.value)
                        }
                        className="w-28 font-bold text-slate-900 bg-orange-50/60 border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                      />
                      <span className="font-bold text-slate-700">Manager:</span>
                      <input
                        type="text"
                        value={ps.programManager}
                        onChange={(e) =>
                          updateDraftField("programManager", e.target.value)
                        }
                        className="w-32 font-bold text-slate-900 bg-orange-50/60 border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <span className="font-bold text-slate-800 shrink-0">
                      Program Sponsor:{" "}
                      <span className="text-[#000000]">
                        {ps.programSponsor}
                      </span>{" "}
                      &nbsp;|&nbsp; Program Manager:{" "}
                      <span className="text-[#000000]">
                        {ps.programManager}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* 2. DETAILED BENEFITS MAP TABLE */}
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
                    <Icon
                      icon="solar:checklist-minimalistic-bold-duotone"
                      width={17}
                      className="text-[#F15A22]"
                    />
                    Strategic Alignment Benefits Map &amp; Measurable KPIs
                  </h3>
                  <span className="text-[10.5px] text-slate-500 italic">
                    Note: Uses primary strategic alignment for each benefit to
                    avoid double counting in dashboard roll-ups.
                  </span>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-[12px]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-bold">
                        <th className="p-3">Supports Strategic Priority of:</th>
                        <th className="p-3">Benefit (B1 – B9)</th>
                        <th className="p-3 text-center">KPI RAG (G / A / R)</th>
                        <th className="p-3 text-center">Site Status</th>
                        <th className="p-3">Measurable KPIs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                      {mapRows.map((row, idx) => {
                        const isHuman = row.priority === "Human Capacity";
                        const isTech =
                          row.priority === "Technology Utilization";
                        const prioBadge = isHuman
                          ? "bg-orange-50 text-[#F15A22] border-orange-200"
                          : isTech
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-emerald-50 text-[#1E824C] border-emerald-200";
                        const drvObj = activeScorecard.find(
                          (d: any) => d.driverId === row.id,
                        );
                        const drvRag = computeKpiRagStats(
                          drvObj?.kpis || [],
                          "Auto",
                        );
                        return (
                          <tr
                            key={row.id}
                            className={
                              idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"
                            }
                          >
                            <td className="p-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold border ${prioBadge}`}
                              >
                                {row.priority}
                              </span>
                            </td>
                            <td className="p-3 font-bold text-slate-900">
                              <span className="text-[#F15A22] font-black mr-1.5">
                                {row.id}
                              </span>
                              {row.name}
                            </td>
                            <td className="p-3 text-center">
                              <div className="inline-flex items-center justify-center gap-1 flex-wrap">
                                {drvRag.green > 0 && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-[#E8F8EE] text-[#1E824C] border border-[#A9DFBF]">
                                    {drvRag.green}G
                                  </span>
                                )}
                                {drvRag.amber > 0 && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-[#FFF9E6] text-[#B45309] border border-[#FAD7A0]">
                                    {drvRag.amber}A
                                  </span>
                                )}
                                {drvRag.red > 0 && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5]">
                                    {drvRag.red}R
                                  </span>
                                )}
                                {drvRag.grey > 0 && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                                    {drvRag.grey} Grey
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="p-3 text-center">
                              {renderRagPill(drvRag.effectiveRag)}
                            </td>
                            <td className="p-3 text-[11px] text-slate-600 leading-relaxed max-w-md">
                              {row.kpis}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3. LCP PROGRAM-LEVEL ROLL-UP SUMMARY & FY27 BUDGET */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
                      <Icon
                        icon="solar:Layers-minimalistic-bold-duotone"
                        width={17}
                        className="text-[#F15A22]"
                      />
                      LCP Program Benefits Dashboard — Portfolio &amp; Budget
                      Roll-Up
                    </h3>
                    <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5">
                      <span>
                        Program Manager:{" "}
                        <strong className="text-slate-700">
                          {ps.programManager}
                        </strong>{" "}
                        • Program Sponsor:{" "}
                        <strong className="text-slate-700">
                          {ps.programSponsor}
                        </strong>{" "}
                        • Timeline:
                      </span>
                      {isEditingProgramSlide ? (
                        <span className="inline-flex items-center gap-1">
                          <input
                            type="text"
                            value={ps.startDate}
                            onChange={(e) =>
                              updateDraftField("startDate", e.target.value)
                            }
                            className="w-24 text-[11px] font-bold text-slate-800 bg-orange-50/70 border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                          />
                          <span>–</span>
                          <input
                            type="text"
                            value={ps.endDate}
                            onChange={(e) =>
                              updateDraftField("endDate", e.target.value)
                            }
                            className="w-24 text-[11px] font-bold text-slate-800 bg-orange-50/70 border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                          />
                        </span>
                      ) : (
                        <strong className="text-slate-700">
                          {ps.startDate} – {ps.endDate}
                        </strong>
                      )}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">
                    Reporting Date: {ps.reportingDate}
                  </span>
                </div>

                {/* Rollout Counters */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-[10px] bg-orange-50/60 border border-orange-200/80 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-[10.5px] font-bold text-slate-500 uppercase">
                        Active Project Wave
                      </div>
                      {isEditingProgramSlide ? (
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-xs font-bold text-slate-600">
                            Project
                          </span>
                          <input
                            type="text"
                            value={ps.projectProgress}
                            onChange={(e) =>
                              updateDraftField(
                                "projectProgress",
                                e.target.value,
                              )
                            }
                            className="w-24 text-sm font-black text-[#F15A22] bg-white border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                          />
                        </div>
                      ) : (
                        <div className="text-base font-black text-[#F15A22] mt-0.5">
                          Project {ps.projectProgress}
                        </div>
                      )}
                    </div>
                    <Icon
                      icon="solar:folder-check-bold-duotone"
                      width={26}
                      className="text-[#F15A22] shrink-0"
                    />
                  </div>

                  <div className="p-3 rounded-[10px] bg-emerald-50/60 border border-emerald-200/80 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-[10.5px] font-bold text-slate-500 uppercase">
                        New Sites in Operation
                      </div>
                      {isEditingProgramSlide ? (
                        <input
                          type="text"
                          value={ps.newSitesInOperation}
                          onChange={(e) =>
                            updateDraftField(
                              "newSitesInOperation",
                              e.target.value,
                            )
                          }
                          className="w-full mt-1 text-sm font-black text-[#1E824C] bg-white border border-emerald-300 rounded px-1.5 py-0.5 focus:outline-none"
                        />
                      ) : (
                        <div className="text-base font-black text-[#1E824C] mt-0.5">
                          {ps.newSitesInOperation}
                        </div>
                      )}
                    </div>
                    <Icon
                      icon="solar:check-circle-bold-duotone"
                      width={26}
                      className="text-[#1E824C] shrink-0"
                    />
                  </div>

                  <div className="p-3 rounded-[10px] bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-[10.5px] font-bold text-slate-500 uppercase">
                        Teams Remaining in Program
                      </div>
                      {isEditingProgramSlide ? (
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-xs font-bold text-slate-600">
                            Approx.
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={ps.approxTeamsRemaining}
                            onChange={(e) =>
                              updateDraftField(
                                "approxTeamsRemaining",
                                Number(e.target.value) || 0,
                              )
                            }
                            className="w-16 text-sm font-black text-slate-900 bg-white border border-slate-300 rounded px-1.5 py-0.5 focus:outline-none"
                          />
                          <span className="text-xs font-bold text-slate-600">
                            Teams
                          </span>
                        </div>
                      ) : (
                        <div className="text-base font-black text-slate-800 mt-0.5">
                          Approx. {ps.approxTeamsRemaining} Teams
                        </div>
                      )}
                    </div>
                    <Icon
                      icon="solar:users-group-rounded-bold-duotone"
                      width={26}
                      className="text-slate-600 shrink-0"
                    />
                  </div>
                </div>

                {/* Program Budget Table */}
                <div className="overflow-x-auto border border-slate-200 rounded-[12px]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800 uppercase text-[10px] tracking-wider font-extrabold border-b border-slate-200">
                        <th className="p-2.5">Program Budget — Fund Type</th>
                        <th className="p-2.5 text-right">Baseline Budget</th>
                        <th className="p-2.5 text-right">Actual YTD</th>
                        <th className="p-2.5 text-right">
                          Estimate to Complete (ETC)
                        </th>
                        <th className="p-2.5 text-right">
                          Estimate at Completion (EAC)
                        </th>
                        <th className="p-2.5 text-center">Variance %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700 font-medium">
                      {activeBudgetRows.map((b: any, i: number) => {
                        const isTotal = b.fundType === "TOTAL";
                        return (
                          <tr
                            key={i}
                            className={
                              isTotal
                                ? "bg-[#FBE0B5]/40 font-black text-slate-900"
                                : "bg-white"
                            }
                          >
                            <td className="p-2.5 font-bold">
                              {isEditingProgramSlide ? (
                                <input
                                  type="text"
                                  value={b.fundType}
                                  onChange={(e) =>
                                    updateDraftBudget(
                                      i,
                                      "fundType",
                                      e.target.value,
                                    )
                                  }
                                  className="w-36 font-bold text-slate-900 bg-white border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                                />
                              ) : (
                                b.fundType
                              )}
                            </td>
                            {(["baseline", "ytd", "etc", "eac"] as const).map(
                              (colKey) => (
                                <td key={colKey} className="p-2.5 text-right">
                                  {isEditingProgramSlide ? (
                                    <input
                                      type="text"
                                      value={b[colKey]}
                                      onChange={(e) =>
                                        updateDraftBudget(
                                          i,
                                          colKey,
                                          e.target.value,
                                        )
                                      }
                                      className="w-24 text-right font-semibold text-slate-900 bg-white border border-[#F15A22]/40 rounded px-1.5 py-0.5 focus:outline-none"
                                    />
                                  ) : (
                                    b[colKey]
                                  )}
                                </td>
                              ),
                            )}
                            <td className="p-2.5 text-center">
                              {isEditingProgramSlide ? (
                                <input
                                  type="text"
                                  value={b.variance}
                                  onChange={(e) =>
                                    updateDraftBudget(
                                      i,
                                      "variance",
                                      e.target.value,
                                    )
                                  }
                                  className="w-16 text-center font-bold text-[#1E824C] bg-white border border-emerald-300 rounded px-1.5 py-0.5 focus:outline-none"
                                />
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#1E824C] font-bold text-[10.5px] border border-emerald-200">
                                  {b.variance}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })()}

      {/* =========================================================================
          VIEW 2: PRM SURVEY EMPIRICAL RESULTS (n=2, Nov 4, 2026)
          ========================================================================= */}
      {activeView === "SURVEY" && (
        <div className="bg-white rounded-[16px] border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-slate-200 gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#000000] tracking-tight flex items-center gap-2">
                <Icon
                  icon="solar:chat-round-line-bold-duotone"
                  width={22}
                  className="text-[#F15A22]"
                />
                PRM Post-Implementation Survey Results
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Two responses: 4 November 2026 • 1 Site Owner &amp; 1 Site
                Member • 1–5 Agreement Scale (Floor: 3.0, Target: 4.0)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E8F8EE] text-[#1E824C] border border-[#A3E4D7]/50 w-fit">
                <Icon
                  icon="solar:check-circle-bold"
                  width={14}
                  className="text-[#27AE60]"
                />
                Mean Score: 4.1 / 5.0 (All 16 Dimensions Met Floor)
              </span>
              {isAuthorizedAdmin && (
                <button
                  type="button"
                  onClick={() => setIsSurveyModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-[8px] transition cursor-pointer shadow-2xs"
                >
                  <Icon
                    icon="solar:document-add-bold"
                    width={14}
                    className="text-[#FCB511]"
                  />
                  <span>Manage Questions / Import MS Forms</span>
                </button>
              )}
            </div>
          </div>

          {/* Qualitative Feedback Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-[#F2FBF5] p-3.5 rounded-[12px] border border-[#C8E6C9] space-y-1">
              <div className="text-[10px] uppercase font-bold text-[#2E7D32] flex items-center gap-1">
                <Icon icon="solar:like-bold" width={13} />
                What Improved Most
              </div>
              <p className="text-xs text-slate-800 font-semibold leading-snug">
                "Metadata has made it much easier to find documents related to a
                specific access to information request."
              </p>
              <div className="text-[10px] text-slate-500 italic pt-1">
                — PRM Site Owner (Consent: Named)
              </div>
            </div>

            <div className="bg-[#FFFBF5] p-3.5 rounded-[12px] border border-[#FBE0B5] space-y-1">
              <div className="text-[10px] uppercase font-bold text-[#F15A22] flex items-center gap-1">
                <Icon icon="solar:danger-triangle-bold" width={13} />
                What Remains Difficult (Root Cause)
              </div>
              <p className="text-xs text-slate-800 font-semibold leading-snug">
                "I still need to learn how to sync my OneDrive with our SP site
                so I don't need to manually upload documents."
              </p>
              <div className="text-[10px] text-slate-500 italic pt-1">
                — Explains 'v2/draft' filename rise (468 ➔ 607)
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-[12px] border border-slate-200 space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-600 flex items-center gap-1">
                <Icon icon="solar:info-circle-bold" width={13} />
                General Observation
              </div>
              <p className="text-xs text-slate-800 font-semibold leading-snug">
                "Because our N drive was well organized already, the main
                benefit of moving to SharePoint is improved search."
              </p>
              <div className="text-[10px] text-slate-500 italic pt-1">
                — Strategic Findability Confirmed
              </div>
            </div>
          </div>

          {/* Survey Questions Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-[10px]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-extrabold text-[10.5px]">
                  <th className="p-2.5">Domain</th>
                  <th className="p-2.5">Survey Question (Exact Wording)</th>
                  <th className="p-2.5 text-center">Benefit</th>
                  <th className="p-2.5 text-center">Site Owner</th>
                  <th className="p-2.5 text-center">Site Member</th>
                  <th className="p-2.5 text-center">Mean (1–5)</th>
                  <th className="p-2.5 text-right">Floor Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {(data?.surveyQuestions && data.surveyQuestions.length > 0
                  ? data.surveyQuestions.map((sq: any) => ({
                      domain: sq.domain || "General",
                      q: sq.question || "",
                      ben: sq.benefitLink || "B8",
                      owner: sq.siteOwnerScore ?? "-",
                      mem: sq.siteMemberScore ?? "-",
                      mean: Number(sq.meanScore) || 4.0,
                      stat: sq.floorStatus || "On Target",
                    }))
                  : [
                      {
                        domain: "Site ownership",
                        q: "I feel confident managing access and permissions for the SharePoint site.",
                        ben: "B2; B8",
                        owner: 4,
                        mem: "-",
                        mean: 4.0,
                        stat: "On Target",
                      },
                      {
                        domain: "Site ownership",
                        q: "I feel confident maintaining the site’s document organization and metadata.",
                        ben: "B7; B8",
                        owner: 5,
                        mem: "-",
                        mean: 5.0,
                        stat: "Above Target",
                      },
                      {
                        domain: "Support confidence",
                        q: "I know where to go for help when I cannot resolve a SharePoint issue myself.",
                        ben: "B3; B8",
                        owner: 4,
                        mem: "-",
                        mean: 4.0,
                        stat: "On Target",
                      },
                      {
                        domain: "Findability",
                        q: "It is easier to find the documents and information I need.",
                        ben: "B5",
                        owner: 3,
                        mem: 4,
                        mean: 3.5,
                        stat: "Above Floor",
                      },
                      {
                        domain: "Storage clarity",
                        q: "It is clear to me where documents should be stored.",
                        ben: "B7; B8",
                        owner: 5,
                        mem: 4,
                        mean: 4.5,
                        stat: "Above Target",
                      },
                      {
                        domain: "Organization",
                        q: "Documents are better organized than they were before.",
                        ben: "B7",
                        owner: 3,
                        mem: 4,
                        mean: 3.5,
                        stat: "Above Floor",
                      },
                      {
                        domain: "Metadata effectiveness",
                        q: "Using metadata makes it easier to organize and find documents.",
                        ben: "B5; B7",
                        owner: 4,
                        mem: 4,
                        mean: 4.0,
                        stat: "On Target",
                      },
                      {
                        domain: "Version control",
                        q: "It is easier to identify and work with the correct version of a document.",
                        ben: "B1; B5",
                        owner: 5,
                        mem: 4,
                        mean: 4.5,
                        stat: "Above Target",
                      },
                      {
                        domain: "Collaboration",
                        q: "It is easier to share and collaborate on documents with others.",
                        ben: "B1; B6",
                        owner: 4,
                        mem: 4,
                        mean: 4.0,
                        stat: "On Target",
                      },
                      {
                        domain: "Secure access",
                        q: "I am confident that sensitive information is only accessible to the right people.",
                        ben: "B2",
                        owner: 5,
                        mem: 4,
                        mean: 4.5,
                        stat: "Above Target",
                      },
                      {
                        domain: "Remote work",
                        q: "The new SharePoint site has made my day-to-day work easier both in-office and while working off-site.",
                        ben: "B4; B6",
                        owner: 3,
                        mem: 4,
                        mean: 3.5,
                        stat: "Above Floor",
                      },
                      {
                        domain: "Communications",
                        q: "I received the information I needed at the right time during the transition.",
                        ben: "B8",
                        owner: 4,
                        mem: 4,
                        mean: 4.0,
                        stat: "On Target",
                      },
                      {
                        domain: "Training",
                        q: "The training prepared me to use the new SharePoint site effectively.",
                        ben: "B8",
                        owner: 5,
                        mem: 4,
                        mean: 4.5,
                        stat: "Above Target",
                      },
                      {
                        domain: "Support",
                        q: "I knew where to go for help or support when I needed it.",
                        ben: "B3; B8",
                        owner: 5,
                        mem: 4,
                        mean: 4.5,
                        stat: "Above Target",
                      },
                      {
                        domain: "Engagement",
                        q: "I had opportunities to provide input during the design through to transition.",
                        ben: "B8",
                        owner: 5,
                        mem: 4,
                        mean: 4.5,
                        stat: "Above Target",
                      },
                      {
                        domain: "Client needs",
                        q: "The project team understood our department’s needs and concerns.",
                        ben: "B8",
                        owner: 5,
                        mem: 4,
                        mean: 4.5,
                        stat: "Above Target",
                      },
                    ]
                ).map((row: any, idx: number) => (
                  <tr
                    key={idx}
                    className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}
                  >
                    <td className="p-2.5 font-bold text-slate-700">
                      {row.domain}
                    </td>
                    <td className="p-2.5 text-slate-800">{row.q}</td>
                    <td className="p-2.5 text-center text-slate-500 font-bold">
                      {row.ben}
                    </td>
                    <td className="p-2.5 text-center font-bold text-slate-900">
                      {row.owner}
                    </td>
                    <td className="p-2.5 text-center font-bold text-slate-600">
                      {row.mem}
                    </td>
                    <td className="p-2.5 text-center font-black text-[#F15A22] text-[13px]">
                      {row.mean.toFixed(1)}
                    </td>
                    <td className="p-2.5 text-right">
                      {getStatusBadge(
                        row.stat === "Above Floor" ? "Monitor" : "On Track",
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 3: M365 TECHNICAL AUDIT (Nov 5, 2026)
          ========================================================================= */}
      {activeView === "TECHNICAL" && (
        <div className="bg-white rounded-[16px] border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-slate-200 gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#000000] tracking-tight flex items-center gap-2">
                <Icon
                  icon="solar:server-square-bold-duotone"
                  width={22}
                  className="text-[#F15A22]"
                />
                SharePoint &amp; Microsoft 365 Technical Audit
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Automated site inventory &amp; post-migration comparison • Nov
                5, 2026 Technical Audit
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E8F8EE] text-[#1E824C] border border-[#A3E4D7]/50 w-fit">
              <Icon
                icon="solar:check-circle-bold"
                width={14}
                className="text-[#27AE60]"
              />
              Zero Security Exceptions Enforced
            </span>
          </div>

          {/* Technical Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200 space-y-1">
              <div className="text-[10.5px] font-bold text-slate-500">
                Folder Count
              </div>
              <div className="text-base sm:text-lg font-black text-[#F15A22]">
                541 ➔ 44
              </div>
              <div className="text-[10px] font-bold text-emerald-600">
                -91.9% reduction
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200 space-y-1">
              <div className="text-[10.5px] font-bold text-slate-500">
                ROT Elimination
              </div>
              <div className="text-base sm:text-lg font-black text-[#F15A22]">
                2,175 ➔ 1,300
              </div>
              <div className="text-[10px] font-bold text-emerald-600">
                -40.2% (Tgt: 50%)
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200 space-y-1">
              <div className="text-[10.5px] font-bold text-slate-500">
                Storage Footprint
              </div>
              <div className="text-base sm:text-lg font-black text-[#F15A22]">
                3.90 ➔ 3.31 GB
              </div>
              <div className="text-[10px] font-bold text-emerald-600">
                -15.1% reduction
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200 space-y-1">
              <div className="text-[10.5px] font-bold text-slate-500">
                Version Tokens
              </div>
              <div className="text-base sm:text-lg font-black text-[#D32F2F]">
                468 ➔ 607
              </div>
              <div className="text-[10px] font-bold text-red-600">
                +29.7% watch habit
              </div>
            </div>
          </div>

          {/* Technical Inventory Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-[10px]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-extrabold text-[10.5px]">
                  <th className="p-2.5">Technical Metric Dimension</th>
                  <th className="p-2.5 text-center">Baseline</th>
                  <th className="p-2.5 text-center">Post-Go-Live</th>
                  <th className="p-2.5 text-center">Variance %</th>
                  <th className="p-2.5 text-center">Target Goal</th>
                  <th className="p-2.5">
                    Technical Finding &amp; Governance Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {[
                  {
                    dim: "Folder Architecture (Total Folders)",
                    base: "541",
                    curr: "44",
                    var: "-91.9%",
                    tgt: "Major drop",
                    finding:
                      "Maximum depth collapsed from 8 levels to 2; zero path length errors.",
                  },
                  {
                    dim: "Maximum Folder Depth",
                    base: "8 levels",
                    curr: "2 levels",
                    var: "-75.0%",
                    tgt: "<= 3 levels",
                    finding:
                      "Flattest hierarchy achieved across PRM document libraries.",
                  },
                  {
                    dim: "ROT Files (Redundant, Obsolete, Trivial)",
                    base: "2,175",
                    curr: "1,300",
                    var: "-40.2%",
                    tgt: "50% reduction",
                    finding:
                      "1,300 files remain; secondary archiving underway.",
                  },
                  {
                    dim: "Cloud Storage Footprint",
                    base: "3.90 GB",
                    curr: "3.31 GB",
                    var: "-15.1%",
                    tgt: "20% reduction",
                    finding:
                      "Decreased by 0.59 GB; ongoing cleanup to hit 20% mark.",
                  },
                  {
                    dim: "Version-Token Filenames ('v2/final/draft')",
                    base: "468",
                    curr: "607",
                    var: "+29.7%",
                    tgt: "0% growth",
                    finding:
                      "Habitual naming under watch; OneDrive sync clinics scheduled.",
                  },
                  {
                    dim: "Duplicate Files",
                    base: "117",
                    curr: "49",
                    var: "-58.1%",
                    tgt: "Substantial drop",
                    finding: "Duplicate file sprawl reduced by more than half.",
                  },
                  {
                    dim: "Generic / Ambiguous Filenames",
                    base: "347",
                    curr: "41",
                    var: "-88.2%",
                    tgt: "< 50 files",
                    finding:
                      "Standardized titles; enterprise findability drastically improved.",
                  },
                  {
                    dim: "Unlabelled Sensitive Files",
                    base: "205",
                    curr: "205",
                    var: "0% labelled",
                    tgt: "100% labelled",
                    finding:
                      "Purview retention and sensitivity labels require automated deployment.",
                  },
                  {
                    dim: "'Everyone' Sharing Grants",
                    base: "0",
                    curr: "0",
                    var: "0 grants",
                    tgt: "0 grants",
                    finding:
                      "Confidentiality boundary maintained; BC FIPPA baseline enforced.",
                  },
                  {
                    dim: "Folder-Level Permission Exceptions",
                    base: "0",
                    curr: "0",
                    var: "0 exceptions",
                    tgt: "0 exceptions",
                    finding:
                      "Clean site-level permission inheritance preventing privilege drift.",
                  },
                ].map((row, idx) => (
                  <tr
                    key={idx}
                    className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}
                  >
                    <td className="p-2.5 font-bold text-slate-900">
                      {row.dim}
                    </td>
                    <td className="p-2.5 text-center text-slate-600 font-semibold">
                      {row.base}
                    </td>
                    <td className="p-2.5 text-center font-black text-slate-900">
                      {row.curr}
                    </td>
                    <td className="p-2.5 text-center font-black text-[#F15A22] text-[13px]">
                      {row.var}
                    </td>
                    <td className="p-2.5 text-center text-slate-500 font-semibold">
                      {row.tgt}
                    </td>
                    <td className="p-2.5 text-slate-700">{row.finding}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: EDIT ACTION RECOMMENDATIONS / NEXT ACTIONS
          ========================================================================= */}
      {isEditModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditModalOpen(false);
          }}
          className="langara-branding-scope fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-4"
        >
          <div className="bg-white rounded-[16px] max-w-xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 space-y-3.5 sm:space-y-4 animate-in fade-in duration-200 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-orange-100 flex items-center justify-center text-[#F15A22] shrink-0">
                  <Icon icon="lucide:pencil" width={16} />
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                    Edit Focus Areas &amp; Next Actions
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                    Update steering committee actions for Review Gate 2
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer shrink-0"
              >
                <Icon icon="lucide:x" width={20} />
              </button>
            </div>

            <div className="space-y-3.5 overflow-y-auto pr-1 flex-1">
              {(data?.needsAttention || []).map((na: any) => (
                <div
                  key={na.id}
                  className="p-3 sm:p-3.5 bg-slate-50 rounded-[10px] border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {na.title}
                    </span>
                    <span className="text-[9.5px] uppercase font-bold px-2 py-0.5 rounded bg-red-100 text-red-700 shrink-0">
                      {na.severity}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-[11.5px] text-slate-600 italic">
                    "{na.issue}"
                  </p>
                  <div>
                    <label className="block text-[10.5px] sm:text-[11px] font-bold text-slate-700 mb-1">
                      Action Recommendation:
                    </label>
                    <textarea
                      rows={2}
                      value={editedRecs[na.id] || ""}
                      onChange={(e) =>
                        setEditedRecs((prev) => ({
                          ...prev,
                          [na.id]: e.target.value,
                        }))
                      }
                      className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-[6px] focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-3.5 sm:px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingRecs}
                onClick={handleSaveRecommendations}
                className="px-4 sm:px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#F15A22] to-[#F29705] rounded-full hover:opacity-95 shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {savingRecs ? (
                  <Icon icon="eos-icons:loading" width={14} />
                ) : (
                  <Icon icon="lucide:check" width={14} />
                )}
                <span>{savingRecs ? "Saving..." : "Save Recommendations"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SUPERADMIN CENTRALIZED GOVERNANCE CONFIGURATION WORKSHEET MODAL
          ========================================================================= */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-[16px] shadow-2xl max-w-4xl w-full p-4 sm:p-6 border border-slate-200 max-h-[92vh] flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-sm">
                  <Icon icon="solar:settings-bold" width={18} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                    Centralized Governance &amp; Thresholds Configuration
                    Worksheet
                  </h3>
                  <p className="text-xs text-slate-500">
                    Admin governance settings: Changes automatically re-evaluate
                    scorecards, RAG labels, and conditional formatting
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsConfigModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer shrink-0"
              >
                <Icon icon="lucide:x" width={20} />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto pr-1 flex-1 text-xs">
              {/* Scale Max and Formula */}
              <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200 space-y-2">
                <div className="font-extrabold text-slate-900 text-xs">
                  Core Scale &amp; Index Formula
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Scale Maximum (Ceiling):
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={governanceConfigState?.scaleMax || 5.0}
                      onChange={(e) =>
                        setGovernanceConfigState((prev: any) => ({
                          ...prev,
                          scaleMax: Number(e.target.value) || 5.0,
                        }))
                      }
                      className="w-full text-xs p-2 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Realization Formula Description:
                    </label>
                    <input
                      type="text"
                      value={
                        governanceConfigState?.realizationIndexFormula ||
                        "(Arithmetic Mean Score / Scale Max) * 100%"
                      }
                      onChange={(e) =>
                        setGovernanceConfigState((prev: any) => ({
                          ...prev,
                          realizationIndexFormula: e.target.value,
                        }))
                      }
                      className="w-full text-xs p-2 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                    />
                  </div>
                </div>
              </div>

              {/* Threshold Rules Table */}
              <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200 space-y-2">
                <div className="font-extrabold text-slate-900 text-xs">
                  Performance Thresholds &amp; Technical Targets
                </div>
                <div className="space-y-2">
                  {(governanceConfigState?.thresholds || []).map(
                    (th: any, idx: number) => (
                      <div
                        key={th.key || idx}
                        className="p-2.5 bg-white rounded border border-slate-200 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold text-slate-800">
                          <input
                            type="text"
                            value={th.title || ""}
                            onChange={(e) => {
                              const updated = [
                                ...(governanceConfigState.thresholds || []),
                              ];
                              updated[idx].title = e.target.value;
                              setGovernanceConfigState((prev: any) => ({
                                ...prev,
                                thresholds: updated,
                              }));
                            }}
                            className="flex-1 text-xs font-bold text-slate-900 p-1 bg-slate-50 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                            placeholder="Threshold Name (align with M365 Audit)"
                          />
                          <span className="text-[10px] text-slate-500 font-normal shrink-0">
                            Key: {th.key}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                          <div>
                            <label className="block text-[10px] font-semibold text-emerald-700 mb-0.5">
                              Green Condition:
                            </label>
                            <input
                              type="text"
                              value={th.greenCondition || ""}
                              onChange={(e) => {
                                const updated = [
                                  ...(governanceConfigState.thresholds || []),
                                ];
                                updated[idx].greenCondition = e.target.value;
                                setGovernanceConfigState((prev: any) => ({
                                  ...prev,
                                  thresholds: updated,
                                }));
                              }}
                              className="w-full text-xs p-1.5 bg-emerald-50/50 border border-emerald-300 rounded focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-amber-700 mb-0.5">
                              Amber Condition:
                            </label>
                            <input
                              type="text"
                              value={th.amberCondition || ""}
                              onChange={(e) => {
                                const updated = [
                                  ...(governanceConfigState.thresholds || []),
                                ];
                                updated[idx].amberCondition = e.target.value;
                                setGovernanceConfigState((prev: any) => ({
                                  ...prev,
                                  thresholds: updated,
                                }));
                              }}
                              className="w-full text-xs p-1.5 bg-amber-50/50 border border-amber-300 rounded focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-rose-700 mb-0.5">
                              Red Condition:
                            </label>
                            <input
                              type="text"
                              value={th.redCondition || ""}
                              onChange={(e) => {
                                const updated = [
                                  ...(governanceConfigState.thresholds || []),
                                ];
                                updated[idx].redCondition = e.target.value;
                                setGovernanceConfigState((prev: any) => ({
                                  ...prev,
                                  thresholds: updated,
                                }));
                              }}
                              className="w-full text-xs p-1.5 bg-rose-50/50 border border-rose-300 rounded focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Staff Training Completion Manual Override */}
              <div className="p-3 bg-orange-50/50 rounded-[10px] border border-orange-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-extrabold text-slate-900 text-xs">
                    Department Staff Training Completion (Manual Entry)
                  </div>
                  <button
                    type="button"
                    disabled={savingOutcomes}
                    onClick={handleSaveOutcomes}
                    className="px-2.5 py-1 bg-[#F15A22] hover:bg-[#D84315] text-white text-[11px] font-bold rounded transition cursor-pointer disabled:opacity-50"
                  >
                    {savingOutcomes ? "Saving..." : "Update Training Count"}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Total Staff Who Completed Training:
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={trainedStaffInput}
                      onChange={(e) =>
                        setTrainedStaffInput(Number(e.target.value) || 0)
                      }
                      className="w-full text-xs p-2 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Total Staff Requiring Training:
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={totalStaffInput}
                      onChange={(e) =>
                        setTotalStaffInput(Number(e.target.value) || 1)
                      }
                      className="w-full text-xs p-2 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                    />
                  </div>
                </div>
              </div>

              {/* Benefits Map Strategic Priority Assignment */}
              <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200 space-y-2">
                <div className="font-extrabold text-slate-900 text-xs">
                  Benefits Map — Strategic Priority Relationships (B1 – B9)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(activeScorecard || []).map((drv: any) => (
                    <div
                      key={drv.driverId}
                      className="p-2 bg-white rounded border border-slate-200 space-y-1"
                    >
                      <div
                        className="font-bold text-slate-800 text-[11px] truncate"
                        title={drv.name}
                      >
                        <span className="text-[#F15A22] mr-1">
                          {drv.driverId}
                        </span>
                        {drv.name}
                      </div>
                      <select
                        value={
                          driverPrioritiesState[drv.driverId] ||
                          drv.strategicPriority ||
                          "Human Capacity"
                        }
                        onChange={(e) =>
                          setDriverPrioritiesState((prev) => ({
                            ...prev,
                            [drv.driverId]: e.target.value,
                          }))
                        }
                        className="w-full text-[11px] p-1 bg-slate-50 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                      >
                        <option value="Human Capacity">Human Capacity</option>
                        <option value="Technology Utilization">
                          Technology Utilization
                        </option>
                        <option value="Campus Development">
                          Campus Development
                        </option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* 1-5 Scoring Methodology Definitions */}
              <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200 space-y-2">
                <div className="font-extrabold text-slate-900 text-xs">
                  1–5 Scale Maturity Definitions
                </div>
                <div className="space-y-1.5">
                  {(governanceConfigState?.scoringMethodology || []).map(
                    (sm: any, idx: number) => (
                      <div
                        key={sm.level || idx}
                        className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded border border-slate-200"
                      >
                        <div className="col-span-1 text-center font-bold text-slate-800">
                          L{sm.level}
                        </div>
                        <div className="col-span-3">
                          <input
                            type="text"
                            value={sm.label || ""}
                            onChange={(e) => {
                              const updated = [
                                ...(governanceConfigState.scoringMethodology ||
                                  []),
                              ];
                              updated[idx].label = e.target.value;
                              setGovernanceConfigState((prev: any) => ({
                                ...prev,
                                scoringMethodology: updated,
                              }));
                            }}
                            className="w-full text-xs p-1 border border-slate-300 rounded"
                          />
                        </div>
                        <div className="col-span-6">
                          <input
                            type="text"
                            value={sm.description || ""}
                            onChange={(e) => {
                              const updated = [
                                ...(governanceConfigState.scoringMethodology ||
                                  []),
                              ];
                              updated[idx].description = e.target.value;
                              setGovernanceConfigState((prev: any) => ({
                                ...prev,
                                scoringMethodology: updated,
                              }));
                            }}
                            className="w-full text-xs p-1 border border-slate-300 rounded"
                          />
                        </div>
                        <div className="col-span-2">
                          <input
                            type="text"
                            value={sm.color || ""}
                            onChange={(e) => {
                              const updated = [
                                ...(governanceConfigState.scoringMethodology ||
                                  []),
                              ];
                              updated[idx].color = e.target.value;
                              setGovernanceConfigState((prev: any) => ({
                                ...prev,
                                scoringMethodology: updated,
                              }));
                            }}
                            className="w-full text-xs p-1 border border-slate-300 rounded text-center"
                          />
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={() => setIsConfigModalOpen(false)}
                className="px-3.5 sm:px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingConfig}
                onClick={handleSaveGovernanceConfig}
                className="px-4 sm:px-5 py-2 text-xs font-bold text-white bg-slate-900 rounded-full hover:bg-slate-800 shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {savingConfig ? (
                  <Icon icon="eos-icons:loading" width={14} />
                ) : (
                  <Icon icon="lucide:check" width={14} />
                )}
                <span>
                  {savingConfig
                    ? "Saving Config..."
                    : "Save Governance Worksheet"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          BENEFITS CHECKPOINT TRACKER & 2-DAY AUTOMATED ALERT MODAL
          ========================================================================= */}
      {isCheckpointModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-[16px] shadow-2xl max-w-4xl w-full p-4 sm:p-6 border border-slate-200 max-h-[92vh] flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-orange-100 text-[#F15A22] flex items-center justify-center font-bold">
                  <Icon icon="solar:calendar-mark-bold" width={18} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                    Benefits Checkpoint Tracker &amp; Automated 2-Day Alerts
                  </h3>
                  <p className="text-xs text-slate-500">
                    Set checkpoint dates by department/project, assign Benefits
                    Owners, and trigger automated email reminders 2 days prior
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckpointModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer shrink-0"
              >
                <Icon icon="lucide:x" width={20} />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto pr-1 flex-1 text-xs">
              {checkpointsEditState.map((cp: any, idx: number) => (
                <div
                  key={cp.checkpointNumber || idx}
                  className="p-3 bg-slate-50 rounded-[10px] border border-slate-200 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-black text-slate-900 text-xs">
                      Checkpoint {cp.checkpointNumber}: {cp.name}
                    </span>
                    <select
                      value={cp.status || "UPCOMING"}
                      onChange={(e) => {
                        const updated = [...checkpointsEditState];
                        updated[idx].status = e.target.value;
                        setCheckpointsEditState(updated);
                      }}
                      className="text-[11px] font-bold p-1 bg-white border border-slate-300 rounded"
                    >
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="UPCOMING">UPCOMING</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                        Calendar Due Date (2-Day Alert):
                      </label>
                      <input
                        type="date"
                        min={(() => {
                          const prevDates = checkpointsEditState
                            .slice(0, idx)
                            .map((p: any) =>
                              p.dueDate
                                ? new Date(p.dueDate).toISOString().split("T")[0]
                                : "",
                            )
                            .filter(Boolean);
                          return prevDates.length > 0
                            ? prevDates[prevDates.length - 1]
                            : undefined;
                        })()}
                        value={
                          cp.dueDate
                            ? new Date(cp.dueDate).toISOString().split("T")[0]
                            : ""
                        }
                        onChange={(e) => {
                          const updated = [...checkpointsEditState];
                          updated[idx].dueDate = e.target.value || null;
                          if (e.target.value) {
                            const d = new Date(`${e.target.value}T12:00:00`);
                            updated[idx].targetDate = d.toLocaleDateString(
                              "en-US",
                              { month: "short", day: "numeric", year: "numeric" },
                            );
                            updated[idx].alertSent = false;
                          }
                          setCheckpointsEditState(updated);
                        }}
                        className="w-full text-xs p-1.5 bg-white border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                        Benefits Owner Name:
                      </label>
                      <input
                        type="text"
                        value={cp.ownerName || ""}
                        onChange={(e) => {
                          const updated = [...checkpointsEditState];
                          updated[idx].ownerName = e.target.value;
                          setCheckpointsEditState(updated);
                        }}
                        placeholder="e.g. Joanne Rajotte"
                        className="w-full text-xs p-1.5 bg-white border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                        Benefits Owner Email:
                      </label>
                      <input
                        type="email"
                        value={cp.ownerEmail || ""}
                        onChange={(e) => {
                          const updated = [...checkpointsEditState];
                          updated[idx].ownerEmail = e.target.value;
                          setCheckpointsEditState(updated);
                        }}
                        placeholder="owner@langara.ca"
                        className="w-full text-xs p-1.5 bg-white border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                        2-Day Alert Recipient:
                      </label>
                      <input
                        type="email"
                        value={cp.alertEmail || "sdesouza@langara.ca"}
                        onChange={(e) => {
                          const updated = [...checkpointsEditState];
                          updated[idx].alertEmail = e.target.value;
                          setCheckpointsEditState(updated);
                        }}
                        className="w-full text-xs p-1.5 bg-orange-50/50 border border-orange-300 rounded"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={() => setIsCheckpointModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingCheckpoints}
                onClick={handleSaveCheckpointsTracker}
                className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#F15A22] to-[#F29705] rounded-full hover:opacity-95 shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Icon
                  icon={
                    savingCheckpoints ? "eos-icons:loading" : "lucide:check"
                  }
                  width={14}
                />
                <span>
                  {savingCheckpoints ? "Saving..." : "Save Tracker & Alerts"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CHANGE MANAGEMENT SURVEY BUILDER & MS FORMS CSV IMPORTER MODAL
          ========================================================================= */}
      {isSurveyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-[16px] shadow-2xl max-w-4xl w-full p-4 sm:p-6 border border-slate-200 max-h-[92vh] flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-[#FCB511] flex items-center justify-center font-bold">
                  <Icon icon="solar:document-add-bold" width={18} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                    Change Management Survey Builder &amp; MS Forms Import
                  </h3>
                  <p className="text-xs text-slate-500">
                    Create/edit internal survey questions or import results
                    exported from Microsoft Forms (.csv)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSurveyModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer shrink-0"
              >
                <Icon icon="lucide:x" width={20} />
              </button>
            </div>

            {/* MS Forms Upload Bar + Add Question */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-orange-50/60 rounded-[10px] border border-orange-200 text-xs">
              <div className="flex items-center gap-2">
                <Icon
                  icon="solar:upload-minimalistic-bold"
                  width={16}
                  className="text-[#F15A22]"
                />
                <span className="font-bold text-slate-800">
                  Import Microsoft Forms CSV:
                </span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleMsFormsCsvUpload}
                  className="text-[11px] file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-[11px] file:font-bold file:bg-[#F15A22] file:text-white hover:file:bg-[#D84315] cursor-pointer"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setSurveyEditState((prev) => [
                    ...prev,
                    {
                      id: `SQ-${prev.length + 1}`,
                      domain: "Adoption",
                      question: "New Change Management Survey Question",
                      benefitLink: "B8",
                      siteOwnerScore: 4,
                      siteMemberScore: 4,
                      meanScore: 4.0,
                      floorStatus: "On Target",
                      source: "Internal",
                    },
                  ])
                }
                className="px-3 py-1.5 bg-slate-900 text-white font-bold rounded text-[11px] hover:bg-slate-800 cursor-pointer flex items-center gap-1"
              >
                <Icon icon="lucide:plus" width={13} />
                Add Question
              </button>
            </div>

            <div className="space-y-2 overflow-y-auto pr-1 flex-1 text-xs">
              {surveyEditState.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  No custom survey rows yet. Click <strong>Add Question</strong>{" "}
                  or upload an <strong>MS Forms CSV</strong> (Columns: Domain,
                  Question, Benefit Link, Owner Score, Member Score, Mean
                  Score).
                </div>
              ) : (
                surveyEditState.map((sq: any, idx: number) => (
                  <div
                    key={sq.id || idx}
                    className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded border border-slate-200"
                  >
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={sq.domain || ""}
                        onChange={(e) => {
                          const u = [...surveyEditState];
                          u[idx].domain = e.target.value;
                          setSurveyEditState(u);
                        }}
                        placeholder="Domain"
                        className="w-full text-xs p-1 bg-white border border-slate-300 rounded"
                      />
                    </div>
                    <div className="col-span-5">
                      <input
                        type="text"
                        value={sq.question || ""}
                        onChange={(e) => {
                          const u = [...surveyEditState];
                          u[idx].question = e.target.value;
                          setSurveyEditState(u);
                        }}
                        placeholder="Survey Question"
                        className="w-full text-xs p-1 bg-white border border-slate-300 rounded"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={sq.benefitLink || ""}
                        onChange={(e) => {
                          const u = [...surveyEditState];
                          u[idx].benefitLink = e.target.value;
                          setSurveyEditState(u);
                        }}
                        placeholder="B1; B8"
                        className="w-full text-xs p-1 bg-white border border-slate-300 rounded text-center"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={sq.meanScore ?? 4.0}
                        onChange={(e) => {
                          const u = [...surveyEditState];
                          u[idx].meanScore = Number(e.target.value) || 0;
                          setSurveyEditState(u);
                        }}
                        className="w-full text-xs p-1 bg-white border border-slate-300 rounded text-center font-bold"
                      />
                    </div>
                    <div className="col-span-1 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          setSurveyEditState((prev) =>
                            prev.filter((_, i) => i !== idx),
                          )
                        }
                        className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                      >
                        <Icon icon="lucide:trash-2" width={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={() => setIsSurveyModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingSurveys}
                onClick={handleSaveSurveys}
                className="px-5 py-2 text-xs font-bold text-white bg-slate-900 rounded-full hover:bg-slate-800 shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Icon
                  icon={savingSurveys ? "eos-icons:loading" : "lucide:check"}
                  width={14}
                />
                <span>
                  {savingSurveys ? "Saving..." : "Save Survey Results"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: BENEFITS SCORECARD KPI MANAGER (+/- ADD, REMOVE, EDIT, MARK N/A & SITE OVERRIDE)
          ========================================================================= */}
      {isKpiModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
          onClick={() => setIsKpiModalOpen(false)}
        >
          <div
            className="bg-white rounded-[16px] shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 shrink-0">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                  <Icon
                    icon="solar:checklist-minimalistic-bold-duotone"
                    width={22}
                    className="text-[#F15A22]"
                  />
                  Benefits Scorecard KPI Manager (+/- &amp; Threshold RAG)
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="text-xs font-bold text-slate-500">
                    Editing Site:
                  </span>
                  <select
                    value={`${activeProject?.projectId || "P1"}::${activeSite?.siteId || "P1-S1"}`}
                    onChange={(e) => {
                      const [pId, sId] = e.target.value.split("::");
                      const nextP = projectsList.find(
                        (p: any) => p.projectId === pId,
                      );
                      const nextS = nextP?.sites?.find(
                        (s: any) => s.siteId === sId,
                      );
                      if (nextP && nextS) {
                        setSelectedProjectId(pId);
                        setSelectedSiteId(sId);
                        const nextSc = JSON.parse(
                          JSON.stringify(
                            nextS.scorecard || data?.scorecard || [],
                          ),
                        );
                        setKpiDraftScorecard(nextSc);
                        setKpiDraftOverrideRag(nextS.overrideRag || "Auto");
                        setKpiDraftOverrideReason(nextS.overrideReason || "");
                        if (nextSc[0]?.driverId) {
                          setKpiActiveDriverId(nextSc[0].driverId);
                        }
                      }
                    }}
                    className="text-xs font-bold text-slate-900 bg-orange-50/70 border border-orange-200 rounded-[8px] px-2.5 py-1 focus:outline-none focus:border-[#F15A22] cursor-pointer"
                  >
                    {projectsList.map((proj: any) =>
                      (proj.sites || []).map((site: any) => (
                        <option
                          key={`${proj.projectId}::${site.siteId}`}
                          value={`${proj.projectId}::${site.siteId}`}
                        >
                          {proj.projectName} → {site.siteName}
                        </option>
                      )),
                    )}
                  </select>
                  <span className="text-[11px] text-slate-500">
                    Add (+), remove (-), or edit Benefits &amp; KPIs (N/A &amp;
                    Not Quantified are excluded from Green %).
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsKpiModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-full cursor-pointer"
              >
                <Icon icon="lucide:x" width={20} />
              </button>
            </div>

            {/* Benefit Selector Pills (B1–B9+) + Add Benefit */}
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {kpiDraftScorecard.map((drv: any) => {
                const isActive = drv.driverId === kpiActiveDriverId;
                return (
                  <button
                    key={drv.driverId}
                    type="button"
                    onClick={() => setKpiActiveDriverId(drv.driverId)}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                      isActive
                        ? "bg-[#F15A22] text-white border-[#F15A22]"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-orange-50"
                    }`}
                  >
                    {drv.driverId} ({(drv.kpis || []).length})
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  const maxNum = kpiDraftScorecard.reduce(
                    (max: number, d: any) => {
                      const m = String(d.driverId || "").match(/^B(\d+)$/i);
                      return m ? Math.max(max, Number(m[1])) : max;
                    },
                    9,
                  );
                  const newId = `B${maxNum + 1}`;
                  const newBenefit = {
                    driverId: newId,
                    name: "New Benefit Driver",
                    strategicPriority: "Human Capacity",
                    status: "Progressing",
                    score: 0,
                    target: 5.0,
                    evidence: "",
                    kpis: [
                      {
                        kpiId: `${newId}-K1`,
                        name: "New KPI Measure",
                        category: "Technical",
                        source: "Technical M365 Audit",
                        baseline: "n/a",
                        actualValue: "",
                        variance: "n/a",
                        thresholdRule: "",
                        ragStatus: "Not Quantified",
                      },
                    ],
                  };
                  setKpiDraftScorecard((prev) => [...prev, newBenefit]);
                  setKpiActiveDriverId(newId);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border border-dashed border-[#F15A22] text-[#F15A22] hover:bg-orange-50 transition cursor-pointer"
              >
                <Icon icon="lucide:plus" width={12} />
                <span>Add Benefit</span>
              </button>
            </div>

            {/* Active Benefit KPIs List */}
            {(() => {
              const drvIdx = kpiDraftScorecard.findIndex(
                (d: any) => d.driverId === kpiActiveDriverId,
              );
              const activeDrv = kpiDraftScorecard[drvIdx];
              if (!activeDrv) return null;
              const kpis = activeDrv.kpis || [];

              const updateKpiField = (
                kIdx: number,
                field: string,
                value: string,
              ) => {
                setKpiDraftScorecard((prev) =>
                  prev.map((d, i) =>
                    i !== drvIdx
                      ? d
                      : {
                          ...d,
                          kpis: (d.kpis || []).map((k: any, j: number) =>
                            j === kIdx ? { ...k, [field]: value } : k,
                          ),
                        },
                  ),
                );
              };

              const addKpiRow = () => {
                setKpiDraftScorecard((prev) =>
                  prev.map((d, i) =>
                    i !== drvIdx
                      ? d
                      : {
                          ...d,
                          kpis: [
                            ...(d.kpis || []),
                            {
                              kpiId: `${d.driverId}-K${(d.kpis || []).length + 1}-${Date.now().toString().slice(-3)}`,
                              name: "New KPI Measure",
                              category: "Technical",
                              actualValue: "",
                              thresholdRule: "",
                              ragStatus: "Green",
                            },
                          ],
                        },
                  ),
                );
              };

              const removeKpiRow = (kIdx: number) => {
                setKpiDraftScorecard((prev) =>
                  prev.map((d, i) =>
                    i !== drvIdx
                      ? d
                      : {
                          ...d,
                          kpis: (d.kpis || []).filter(
                            (_: any, j: number) => j !== kIdx,
                          ),
                        },
                  ),
                );
              };

              return (
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-orange-50/70 border border-orange-200/80 rounded-[10px] px-3 py-2">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                      <span className="text-xs font-black text-[#F15A22] shrink-0">
                        {activeDrv.driverId}
                      </span>
                      <input
                        type="text"
                        value={activeDrv.name || ""}
                        onChange={(e) =>
                          setKpiDraftScorecard((prev) =>
                            prev.map((d, i) =>
                              i === drvIdx ? { ...d, name: e.target.value } : d,
                            ),
                          )
                        }
                        placeholder="Benefit name"
                        className="flex-1 min-w-[180px] text-xs font-extrabold text-slate-900 bg-white border border-orange-200/90 rounded-[6px] px-2 py-1 focus:outline-none focus:border-[#F15A22]"
                      />
                      <select
                        value={activeDrv.strategicPriority || "Human Capacity"}
                        onChange={(e) =>
                          setKpiDraftScorecard((prev) =>
                            prev.map((d, i) =>
                              i === drvIdx
                                ? { ...d, strategicPriority: e.target.value }
                                : d,
                            ),
                          )
                        }
                        className="text-[11px] font-bold text-slate-700 bg-white border border-orange-200/90 rounded-[6px] px-2 py-1 focus:outline-none focus:border-[#F15A22] cursor-pointer"
                      >
                        <option value="Human Capacity">Human Capacity</option>
                        <option value="Technology Utilization">
                          Technology Utilization
                        </option>
                        <option value="Campus Development">
                          Campus Development
                        </option>
                      </select>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {kpiDraftScorecard.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextList = kpiDraftScorecard.filter(
                              (_: any, i: number) => i !== drvIdx,
                            );
                            setKpiDraftScorecard(nextList);
                            setKpiActiveDriverId(
                              nextList[Math.max(0, drvIdx - 1)]?.driverId ||
                                nextList[0]?.driverId ||
                                "",
                            );
                          }}
                          title="Remove this Benefit from this site"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition cursor-pointer"
                        >
                          <Icon icon="lucide:minus" width={13} />
                          <span>Remove Benefit</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={addKpiRow}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#F15A22] hover:bg-[#d94d1a] text-white text-[11px] font-bold transition cursor-pointer"
                      >
                        <Icon icon="lucide:plus" width={13} />
                        <span>Add KPI</span>
                      </button>
                    </div>
                  </div>

                  {kpis.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-500 border border-dashed border-slate-200 rounded-[10px]">
                      No KPIs under {activeDrv.driverId}. Click{" "}
                      <strong>+ Add KPI</strong> to add one.
                    </div>
                  ) : (
                    kpis.map((k: any, kIdx: number) => (
                      <div
                        key={k.kpiId || kIdx}
                        className="p-3 rounded-[10px] border border-slate-200 bg-slate-50/50 space-y-2"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <div className="sm:col-span-5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">
                              KPI Name
                            </label>
                            <input
                              type="text"
                              value={k.name}
                              onChange={(e) =>
                                updateKpiField(kIdx, "name", e.target.value)
                              }
                              className="w-full mt-0.5 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">
                              Type
                            </label>
                            <select
                              value={k.category || "Technical"}
                              onChange={(e) =>
                                updateKpiField(kIdx, "category", e.target.value)
                              }
                              className="w-full mt-0.5 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none"
                            >
                              <option value="Technical">Technical</option>
                              <option value="Survey">Survey</option>
                              <option value="Adoption">Adoption</option>
                              <option value="Financial">Financial</option>
                            </select>
                          </div>
                          <div className="sm:col-span-3">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">
                              RAG Status
                            </label>
                            <select
                              value={k.ragStatus || "Not Quantified"}
                              onChange={(e) =>
                                updateKpiField(
                                  kIdx,
                                  "ragStatus",
                                  e.target.value,
                                )
                              }
                              className="w-full mt-0.5 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none"
                            >
                              <option value="Green">Green (On Track)</option>
                              <option value="Amber">Amber (Monitor)</option>
                              <option value="Red">Red (Needs Attention)</option>
                              <option value="Not Quantified">
                                Grey — Not Quantified (Excluded)
                              </option>
                              <option value="N/A">
                                Grey — N/A for this Site (Excluded)
                              </option>
                            </select>
                          </div>
                          <div className="sm:col-span-1 flex justify-end pt-3">
                            <button
                              type="button"
                              onClick={() => removeKpiRow(kIdx)}
                              title="Remove KPI (-)"
                              className="p-1.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                            >
                              <Icon icon="lucide:minus" width={14} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase">
                              Actual Value / Evidence
                            </label>
                            <input
                              type="text"
                              value={k.actualValue}
                              onChange={(e) =>
                                updateKpiField(
                                  kIdx,
                                  "actualValue",
                                  e.target.value,
                                )
                              }
                              placeholder="e.g. -91.9% (541 -> 44 folders)"
                              className="w-full mt-0.5 text-xs text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase">
                              Threshold Rule
                            </label>
                            <input
                              type="text"
                              value={k.thresholdRule}
                              onChange={(e) =>
                                updateKpiField(
                                  kIdx,
                                  "thresholdRule",
                                  e.target.value,
                                )
                              }
                              placeholder="e.g. Reduction >= 80%"
                              className="w-full mt-0.5 text-xs text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <div className="sm:col-span-3">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">
                              Baseline
                            </label>
                            <input
                              type="text"
                              value={k.baseline || ""}
                              onChange={(e) =>
                                updateKpiField(kIdx, "baseline", e.target.value)
                              }
                              placeholder="e.g. 541 or n/a"
                              className="w-full mt-0.5 text-xs text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">
                              Change / Variance
                            </label>
                            <input
                              type="text"
                              value={k.variance || ""}
                              onChange={(e) =>
                                updateKpiField(kIdx, "variance", e.target.value)
                              }
                              placeholder="e.g. -91.9%"
                              className="w-full mt-0.5 text-xs text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-6">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">
                              Executive Description
                            </label>
                            <input
                              type="text"
                              value={k.description || ""}
                              onChange={(e) =>
                                updateKpiField(
                                  kIdx,
                                  "description",
                                  e.target.value,
                                )
                              }
                              placeholder="Plain-English explanation of why this KPI matters"
                              className="w-full mt-0.5 text-xs text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              );
            })()}

            {/* Site RAG Override Box */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-slate-200 shrink-0 items-end">
              <div className="sm:col-span-4">
                <label className="text-[10px] font-bold text-slate-500 uppercase">
                  Site Overall RAG (Benefits Owner Override)
                </label>
                <select
                  value={kpiDraftOverrideRag}
                  onChange={(e) => setKpiDraftOverrideRag(e.target.value)}
                  className="w-full mt-0.5 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none"
                >
                  <option value="Auto">Auto (≥75% Green / 50–74% Amber)</option>
                  <option value="Green">Manual Override: Green</option>
                  <option value="Amber">Manual Override: Amber</option>
                  <option value="Red">Manual Override: Red</option>
                </select>
              </div>
              <div className="sm:col-span-8">
                <label className="text-[10px] font-bold text-slate-500 uppercase">
                  Override Note (Optional)
                </label>
                <input
                  type="text"
                  value={kpiDraftOverrideReason}
                  onChange={(e) => setKpiDraftOverrideReason(e.target.value)}
                  placeholder="Optional rationale if Benefits Owner overrides automatic RAG"
                  className="w-full mt-0.5 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={() => setIsKpiModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingKpis}
                onClick={handleSaveSiteKpis}
                className="px-5 py-2 text-xs font-bold text-white bg-[#F15A22] hover:bg-[#d94d1a] rounded-full shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Icon
                  icon={savingKpis ? "eos-icons:loading" : "lucide:check"}
                  width={14}
                />
                <span>{savingKpis ? "Saving..." : "Save KPI Scorecard"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: + ADD PROJECT WAVE / DEPARTMENT SITE
          ========================================================================= */}
      {isAddProjectModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
          onClick={() => setIsAddProjectModalOpen(false)}
        >
          <div
            className="bg-white rounded-[16px] shadow-2xl border border-slate-200 w-full max-w-lg p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Icon
                    icon="solar:add-folder-bold-duotone"
                    width={20}
                    className="text-[#F15A22]"
                  />
                  Add Project Wave or Department Site
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  New sites automatically inherit the standard B1–B9 KPI
                  template (you can mark individual KPIs N/A per site).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddProjectModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-full cursor-pointer"
              >
                <Icon icon="lucide:x" width={18} />
              </button>
            </div>

            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-[10px] text-xs font-bold">
              <button
                type="button"
                onClick={() =>
                  setAddProjectForm((p) => ({ ...p, mode: "site" }))
                }
                className={`flex-1 py-1.5 rounded-[8px] transition cursor-pointer ${
                  addProjectForm.mode === "site"
                    ? "bg-white text-[#F15A22] shadow-xs"
                    : "text-slate-600"
                }`}
              >
                + Add Department Site
              </button>
              <button
                type="button"
                onClick={() =>
                  setAddProjectForm((p) => ({ ...p, mode: "project" }))
                }
                className={`flex-1 py-1.5 rounded-[8px] transition cursor-pointer ${
                  addProjectForm.mode === "project"
                    ? "bg-white text-[#F15A22] shadow-xs"
                    : "text-slate-600"
                }`}
              >
                + Add New Project Wave
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {addProjectForm.mode === "project" ? (
                <div>
                  <label className="font-bold text-slate-700">
                    Project Wave Name *
                  </label>
                  <input
                    type="text"
                    value={addProjectForm.projectName}
                    onChange={(e) =>
                      setAddProjectForm((p) => ({
                        ...p,
                        projectName: e.target.value,
                      }))
                    }
                    placeholder="e.g. Project 2 — Finance & Operations"
                    className="w-full mt-1 border border-slate-200 rounded-[8px] px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                  />
                </div>
              ) : (
                <div>
                  <label className="font-bold text-slate-700">
                    Target Project Wave
                  </label>
                  <select
                    value={addProjectForm.projectId}
                    onChange={(e) =>
                      setAddProjectForm((p) => ({
                        ...p,
                        projectId: e.target.value,
                      }))
                    }
                    className="w-full mt-1 border border-slate-200 rounded-[8px] px-3 py-2 bg-white font-semibold focus:outline-none"
                  >
                    {(projectsList.length > 0
                      ? projectsList
                      : [
                          {
                            projectId: "P1",
                            projectName: "Project 1 — Admin Group 1",
                          },
                        ]
                    ).map((proj: any) => (
                      <option key={proj.projectId} value={proj.projectId}>
                        {proj.projectName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700">
                  Department / Site Name{" "}
                  {addProjectForm.mode === "site"
                    ? "*"
                    : "(Optional initial site)"}
                </label>
                <input
                  type="text"
                  value={addProjectForm.siteName}
                  onChange={(e) =>
                    setAddProjectForm((p) => ({
                      ...p,
                      siteName: e.target.value,
                    }))
                  }
                  placeholder="e.g. Human Resources (HR)"
                  className="w-full mt-1 border border-slate-200 rounded-[8px] px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#F15A22]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700">Short Code</label>
                  <input
                    type="text"
                    value={addProjectForm.departmentCode}
                    onChange={(e) =>
                      setAddProjectForm((p) => ({
                        ...p,
                        departmentCode: e.target.value,
                      }))
                    }
                    placeholder="e.g. HR"
                    className="w-full mt-1 border border-slate-200 rounded-[8px] px-2.5 py-1.5 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">
                    Go-Live Date
                  </label>
                  <input
                    type="text"
                    value={addProjectForm.goLiveDate}
                    onChange={(e) =>
                      setAddProjectForm((p) => ({
                        ...p,
                        goLiveDate: e.target.value,
                      }))
                    }
                    placeholder="e.g. Oct 2026"
                    className="w-full mt-1 border border-slate-200 rounded-[8px] px-2.5 py-1.5 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">
                    Benefits Owner
                  </label>
                  <input
                    type="text"
                    value={addProjectForm.benefitsOwner}
                    onChange={(e) =>
                      setAddProjectForm((p) => ({
                        ...p,
                        benefitsOwner: e.target.value,
                      }))
                    }
                    placeholder="Owner name"
                    className="w-full mt-1 border border-slate-200 rounded-[8px] px-2.5 py-1.5 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddProjectModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingProjectSite}
                onClick={handleAddProjectOrSite}
                className="px-5 py-2 text-xs font-bold text-white bg-[#F15A22] hover:bg-[#d94d1a] rounded-full shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Icon
                  icon={savingProjectSite ? "eos-icons:loading" : "lucide:plus"}
                  width={14}
                />
                <span>
                  {savingProjectSite
                    ? "Adding..."
                    : addProjectForm.mode === "project"
                      ? "Create Project"
                      : "Add Site"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BenefitsRealizationDashboard;
