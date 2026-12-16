"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "react-hot-toast";
import Sidebar from "@/components/admin/Sidebar";
import {
  Leaf,
  Settings,
  Layers,
  Activity,
  Image as ImageIcon,
  Users,
  UserCheck,
  MapPin,
  Plus,
  Trash2,
  Edit2,
  Save,
  Upload,
  X,
  RefreshCw,
  Video,
  Calendar,
  Sparkles,
  HeartHandshake,
  Search
} from "lucide-react";
import { compressImage } from "@/lib/compressImage";

export default function AdminGreensAndBrownsPage() {
  const supabase = createClient();
  const [activeTab, setActiveTab] = useState<
    "settings" | "steps" | "impact" | "gallery" | "participation" | "team" | "map"
  >("settings");
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  // Data states
  const [settings, setSettings] = useState<any>({
    project_name: "Greens & Browns",
    logo_url: "",
    hero_heading: "From Temple Flowers to Compost",
    hero_subheading: "Greens & Browns Initiative",
    hero_description:
      "Discover the journey of temple flowers and leaves — from collection to compost — and how we are working to divert organic waste from landfills.",
    hero_cta_text: "Explore the Process",
    hero_cta_secondary_text: "See Our Impact",
    hero_image_url: "",
    problem_heading: "Where Do Temple Flowers Go After the Pooja?",
    problem_description:
      "Large quantities of flowers and leaves are generated every day from temples, homes, religious ceremonies and cultural events. When these materials are mixed with general waste, they end up in landfills. But flowers and leaves are organic materials that can be collected separately, processed and returned to the soil as compost.",
    problem_quote:
      "Our goal is to divert large quantities of temple flower and leaf waste from landfills and return it to the natural cycle through composting.",
    problem_image_url: "",
    why_heading: "From Waste to Resource",
    why_description:
      "The project is not simply about making compost. The larger goal is waste diversion.",
    why_current_flow_heading: "Current Waste Flow",
    why_greens_flow_heading: "Greens & Browns Approach",
    composting_duration: "90 Days",
    video_url: "",
    video_title: "Watch the Journey",
    video_description:
      "See how temple flowers are collected and converted into compost.",
    final_cta_heading: "Every Flower Diverted Matters",
    final_cta_description:
      "What begins as a flower offered with devotion doesn't have to end as landfill waste. Together, we can collect it, process it and return it to the soil.",
    final_cta_button_text: "Get Involved",
    final_cta_button_url: "/contact",
    final_cta_secondary_text: "Contact Us",
    final_cta_secondary_url: "/contact",
    meta_title: "Greens & Browns — Temple Flower Composting",
    meta_description:
      "Discover how Greens & Browns diverts temple flower and leaf waste from landfills through a 6-step composting process."
  });
  const [steps, setSteps] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [participation, setParticipation] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [mapPoints, setMapPoints] = useState<any[]>([]);

  // Modals state
  const [stepModalOpen, setStepModalOpen] = useState(false);
  const [editingStep, setEditingStep] = useState<any>(null);
  const [stepForm, setStepForm] = useState({
    step_number: 1,
    title: "",
    description: "",
    why_text: "",
    icon_name: "leaf",
    image_url: "",
    sort_order: 1,
    is_active: true
  });

  const [statModalOpen, setStatModalOpen] = useState(false);
  const [editingStat, setEditingStat] = useState<any>(null);
  const [statForm, setStatForm] = useState({
    label: "",
    value: "0",
    unit: "KG",
    sort_order: 1,
    is_active: true
  });

  const [monthlyModalOpen, setMonthlyModalOpen] = useState(false);
  const [editingMonthly, setEditingMonthly] = useState<any>(null);
  const [monthlyForm, setMonthlyForm] = useState({
    year: new Date().getFullYear(),
    month: "January",
    waste_collected_kg: 0,
    waste_diverted_kg: 0,
    sort_order: 1,
    is_active: true
  });

  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [editingGallery, setEditingGallery] = useState<any>(null);
  const [galleryForm, setGalleryForm] = useState({
    image_url: "",
    caption: "",
    category: "Collection",
    sort_order: 1,
    is_active: true
  });

  const [partModalOpen, setPartModalOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<any>(null);
  const [partForm, setPartForm] = useState({
    title: "",
    description: "",
    icon_emoji: "🌸",
    cta_text: "Join Program",
    cta_url: "/contact",
    sort_order: 1,
    is_active: true
  });

  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<any>(null);
  const [teamForm, setTeamForm] = useState({
    name: "",
    role: "",
    bio: "",
    image_url: "",
    sort_order: 1,
    is_active: true
  });

  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [editingPoint, setEditingPoint] = useState<any>(null);
  const [geocodingLoading, setGeocodingLoading] = useState(false);
  const [mapPointForm, setMapPointForm] = useState({
    name: "",
    area: "Malleshwaram",
    address: "",
    latitude: 13.0033,
    longitude: 77.5694,
    image_url: "",
    daily_flower_kg: 0,
    collection_frequency: "Daily Morning (7:00 AM - 9:00 AM)",
    sort_order: 1,
    is_active: true
  });

  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  async function fetchAllData() {
    setLoading(true);
    try {
      const [
        { data: settingsList },
        { data: stepsList },
        { data: statsList },
        { data: monthlyList },
        { data: galleryList },
        { data: partList },
        { data: teamList },
        { data: mapPointsList }
      ] = await Promise.all([
        supabase
          .from("gb_project_settings")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(1),
        supabase
          .from("gb_process_steps")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("gb_impact_stats")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("gb_monthly_impact")
          .select("*")
          .order("year", { ascending: false })
          .order("sort_order", { ascending: true }),
        supabase
          .from("gb_gallery")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("gb_participation")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("gb_team_members")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("gb_collection_points")
          .select("*")
          .order("sort_order", { ascending: true })
      ]);

      if (settingsList && settingsList.length > 0) {
        setSettings(settingsList[0]);
      }
      setSteps(stepsList || []);
      setStats(statsList || []);
      setMonthlyData(monthlyList || []);
      setGallery(galleryList || []);
      setParticipation(partList || []);
      setTeam(teamList || []);
      setMapPoints(mapPointsList || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load Greens & Browns data");
    } finally {
      setLoading(false);
    }
  }

  // Upload image helper with client-side compression
    async function handleImageUpload(
    file: File,
    onSuccess: (url: string) => void
  ) {
    if (!file) return;
    setUploadingImage(true);
    try {
      let fileToUpload: File = file;

      try {
        const compressedResult = await compressImage(file, {
          maxDimension: 1200,
          quality: 0.8,
        });
        if (compressedResult?.file) {
          fileToUpload = compressedResult.file;
        }
      } catch (cErr) {
        console.warn("Client compression skipped, uploading original:", cErr);
      }

      // Safely extract extension and generate unique filename
      const rawName = fileToUpload.name || file.name || "image.jpg";
      const fileExt = rawName.includes(".") ? rawName.split(".").pop() : "jpg";
      const fileName = `gb_${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 8)}.${fileExt}`;
      const filePath = `greens-and-browns/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(filePath, fileToUpload, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        // Fallback to "public" bucket if "gallery" bucket is not configured
        const { error: fallbackError } = await supabase.storage
          .from("public")
          .upload(filePath, fileToUpload, {
            cacheControl: "3600",
            upsert: false,
          });
        if (fallbackError) throw fallbackError;
        const { data } = supabase.storage.from("public").getPublicUrl(filePath);
        onSuccess(data.publicUrl);
        toast.success("Image uploaded successfully!");
        return;
      }

      const { data } = supabase.storage.from("gallery").getPublicUrl(filePath);
      onSuccess(data.publicUrl);
      toast.success("Image uploaded successfully!");
    } catch (err: any) {
      toast.error(
        err.message || "Upload failed. You can paste an image URL directly."
      );
    } finally {
      setUploadingImage(false);
    }
  }
  /* ------------------------------------------------------------------ */
  /* Geocoding Lookup Helper (Auto Find Lat/Lng for Temple)             */
  /* ------------------------------------------------------------------ */
  async function handleAutoGeocode() {
    const query = `${mapPointForm.name}, ${mapPointForm.address || mapPointForm.area}, Bengaluru, Karnataka`;
    setGeocodingLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
      );
      const data = await res.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setMapPointForm((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lon
        }));
        toast.success(`Coordinates found: ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
      } else {
        toast.error("Could not find exact coordinates. You can enter them manually.");
      }
    } catch (err: any) {
      toast.error("Geocoding lookup failed. Enter latitude & longitude manually.");
    } finally {
      setGeocodingLoading(false);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Save Global Settings                                               */
  /* ------------------------------------------------------------------ */
  async function handleSaveSettings() {
    setSavingSettings(true);
    try {
      if (settings.id) {
        const { error } = await supabase
          .from("gb_project_settings")
          .update(settings)
          .eq("id", settings.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("gb_project_settings")
          .insert([settings])
          .select();
        if (error) throw error;
        if (data && data[0]) setSettings(data[0]);
      }
      toast.success("Greens & Browns Settings Saved!");
    } catch (err: any) {
      toast.error(err.message || "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Step Handlers                                                      */
  /* ------------------------------------------------------------------ */
  function openStepModal(step: any = null) {
    if (step) {
      setEditingStep(step);
      setStepForm({
        step_number: step.step_number || steps.length + 1,
        title: step.title || "",
        description: step.description || "",
        why_text: step.why_text || "",
        icon_name: step.icon_name || "leaf",
        image_url: step.image_url || "",
        sort_order: step.sort_order ?? steps.length + 1,
        is_active: step.is_active ?? true
      });
    } else {
      setEditingStep(null);
      setStepForm({
        step_number: steps.length + 1,
        title: "",
        description: "",
        why_text: "",
        icon_name: "leaf",
        image_url: "",
        sort_order: steps.length + 1,
        is_active: true
      });
    }
    setStepModalOpen(true);
  }

  async function handleSaveStep() {
    if (!stepForm.title) {
      toast.error("Step title is required");
      return;
    }
    try {
      if (editingStep) {
        const { error } = await supabase
          .from("gb_process_steps")
          .update(stepForm)
          .eq("id", editingStep.id);
        if (error) throw error;
        toast.success("Step updated");
      } else {
        const { error } = await supabase
          .from("gb_process_steps")
          .insert([stepForm]);
        if (error) throw error;
        toast.success("Step added");
      }
      setStepModalOpen(false);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Error saving step");
    }
  }

  async function handleDeleteStep(id: string) {
    if (!confirm("Are you sure you want to delete this process step?")) return;
    try {
      const { error } = await supabase
        .from("gb_process_steps")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setSteps((p) => p.filter((x) => x.id !== id));
      toast.success("Step removed");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete step");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Impact Stat Handlers                                               */
  /* ------------------------------------------------------------------ */
  function openStatModal(stat: any = null) {
    if (stat) {
      setEditingStat(stat);
      setStatForm({
        label: stat.label || "",
        value: stat.value || "0",
        unit: stat.unit || "KG",
        sort_order: stat.sort_order ?? stats.length + 1,
        is_active: stat.is_active ?? true
      });
    } else {
      setEditingStat(null);
      setStatForm({
        label: "",
        value: "0",
        unit: "KG",
        sort_order: stats.length + 1,
        is_active: true
      });
    }
    setStatModalOpen(true);
  }

  async function handleSaveStat() {
    if (!statForm.label) {
      toast.error("Stat label is required");
      return;
    }
    try {
      if (editingStat) {
        const { error } = await supabase
          .from("gb_impact_stats")
          .update(statForm)
          .eq("id", editingStat.id);
        if (error) throw error;
        toast.success("Stat updated");
      } else {
        const { error } = await supabase
          .from("gb_impact_stats")
          .insert([statForm]);
        if (error) throw error;
        toast.success("Stat created");
      }
      setStatModalOpen(false);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Error saving stat");
    }
  }

  async function handleDeleteStat(id: string) {
    if (!confirm("Delete this metric card?")) return;
    try {
      const { error } = await supabase
        .from("gb_impact_stats")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setStats((p) => p.filter((x) => x.id !== id));
      toast.success("Stat deleted");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete stat");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Monthly Data Handlers                                              */
  /* ------------------------------------------------------------------ */
  function openMonthlyModal(item: any = null) {
    if (item) {
      setEditingMonthly(item);
      setMonthlyForm({
        year: item.year || new Date().getFullYear(),
        month: item.month || "January",
        waste_collected_kg: item.waste_collected_kg || 0,
        waste_diverted_kg: item.waste_diverted_kg || 0,
        sort_order: item.sort_order ?? 1,
        is_active: item.is_active ?? true
      });
    } else {
      setEditingMonthly(null);
      setMonthlyForm({
        year: new Date().getFullYear(),
        month: "January",
        waste_collected_kg: 0,
        waste_diverted_kg: 0,
        sort_order: monthlyData.length + 1,
        is_active: true
      });
    }
    setMonthlyModalOpen(true);
  }

  async function handleSaveMonthly() {
    try {
      if (editingMonthly) {
        const { error } = await supabase
          .from("gb_monthly_impact")
          .update(monthlyForm)
          .eq("id", editingMonthly.id);
        if (error) throw error;
        toast.success("Monthly record updated");
      } else {
        const { error } = await supabase
          .from("gb_monthly_impact")
          .insert([monthlyForm]);
        if (error) throw error;
        toast.success("Monthly record added");
      }
      setMonthlyModalOpen(false);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Error saving monthly data");
    }
  }

  async function handleDeleteMonthly(id: string) {
    if (!confirm("Delete this monthly log?")) return;
    try {
      const { error } = await supabase
        .from("gb_monthly_impact")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setMonthlyData((p) => p.filter((x) => x.id !== id));
      toast.success("Monthly log deleted");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete monthly log");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Gallery Handlers                                                   */
  /* ------------------------------------------------------------------ */
  function openGalleryModal(item: any = null) {
    if (item) {
      setEditingGallery(item);
      setGalleryForm({
        image_url: item.image_url || "",
        caption: item.caption || "",
        category: item.category || "Collection",
        sort_order: item.sort_order ?? gallery.length + 1,
        is_active: item.is_active ?? true
      });
    } else {
      setEditingGallery(null);
      setGalleryForm({
        image_url: "",
        caption: "",
        category: "Collection",
        sort_order: gallery.length + 1,
        is_active: true
      });
    }
    setGalleryModalOpen(true);
  }

  async function handleSaveGallery() {
    if (!galleryForm.image_url) {
      toast.error("Please provide or upload an image URL");
      return;
    }
    try {
      if (editingGallery) {
        const { error } = await supabase
          .from("gb_gallery")
          .update(galleryForm)
          .eq("id", editingGallery.id);
        if (error) throw error;
        toast.success("Photo updated");
      } else {
        const { error } = await supabase
          .from("gb_gallery")
          .insert([galleryForm]);
        if (error) throw error;
        toast.success("Photo added to gallery");
      }
      setGalleryModalOpen(false);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Error saving gallery photo");
    }
  }

  async function handleDeleteGallery(id: string) {
    if (!confirm("Remove this photo from the gallery?")) return;
    try {
      const { error } = await supabase.from("gb_gallery").delete().eq("id", id);
      if (error) throw error;
      setGallery((p) => p.filter((x) => x.id !== id));
      toast.success("Photo removed");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete photo");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Participation Cards Handlers                                       */
  /* ------------------------------------------------------------------ */
  function openPartModal(item: any = null) {
    if (item) {
      setEditingPart(item);
      setPartForm({
        title: item.title || "",
        description: item.description || "",
        icon_emoji: item.icon_emoji || "🌸",
        cta_text: item.cta_text || "Join Program",
        cta_url: item.cta_url || "/contact",
        sort_order: item.sort_order ?? participation.length + 1,
        is_active: item.is_active ?? true
      });
    } else {
      setEditingPart(null);
      setPartForm({
        title: "",
        description: "",
        icon_emoji: "🌸",
        cta_text: "Join Program",
        cta_url: "/contact",
        sort_order: participation.length + 1,
        is_active: true
      });
    }
    setPartModalOpen(true);
  }

  async function handleSavePart() {
    if (!partForm.title) {
      toast.error("Card title is required");
      return;
    }
    try {
      if (editingPart) {
        const { error } = await supabase
          .from("gb_participation")
          .update(partForm)
          .eq("id", editingPart.id);
        if (error) throw error;
        toast.success("Participation card updated");
      } else {
        const { error } = await supabase
          .from("gb_participation")
          .insert([partForm]);
        if (error) throw error;
        toast.success("Participation card created");
      }
      setPartModalOpen(false);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Error saving participation card");
    }
  }

  async function handleDeletePart(id: string) {
    if (!confirm("Delete this participation card?")) return;
    try {
      const { error } = await supabase
        .from("gb_participation")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setParticipation((p) => p.filter((x) => x.id !== id));
      toast.success("Card deleted");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete card");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Team Members Handlers                                              */
  /* ------------------------------------------------------------------ */
  function openTeamModal(member: any = null) {
    if (member) {
      setEditingTeam(member);
      setTeamForm({
        name: member.name || "",
        role: member.role || "",
        bio: member.bio || "",
        image_url: member.image_url || "",
        sort_order: member.sort_order ?? team.length + 1,
        is_active: member.is_active ?? true
      });
    } else {
      setEditingTeam(null);
      setTeamForm({
        name: "",
        role: "",
        bio: "",
        image_url: "",
        sort_order: team.length + 1,
        is_active: true
      });
    }
    setTeamModalOpen(true);
  }

    async function handleSaveTeam() {
    if (!teamForm.name.trim()) {
      toast.error("Member name is required");
      return;
    }

    // Role is now optional, so no validation check here

    try {
      const payload = {
        ...teamForm,
        name: teamForm.name.trim(),
        role: teamForm.role?.trim() || null,
        bio: teamForm.bio?.trim() || null,
      };

      if (editingTeam) {
        const { error } = await supabase
          .from("gb_team_members")
          .update(payload)
          .eq("id", editingTeam.id);
        if (error) throw error;
        toast.success("Team member updated");
      } else {
        const { error } = await supabase
          .from("gb_team_members")
          .insert([payload]);
        if (error) throw error;
        toast.success("Team member added");
      }
      setTeamModalOpen(false);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Error saving team member");
    }
  }

  async function handleDeleteTeam(id: string) {
    if (!confirm("Are you sure you want to remove this team member?")) return;
    try {
      const { error } = await supabase
        .from("gb_team_members")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setTeam((p) => p.filter((x) => x.id !== id));
      toast.success("Team member removed");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete team member");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Temple Collection Points (Map) Handlers                            */
  /* ------------------------------------------------------------------ */
  function openMapModal(point: any = null) {
    if (point) {
      setEditingPoint(point);
      setMapPointForm({
        name: point.name || "",
        area: point.area || "Malleshwaram",
        address: point.address || "",
        latitude: point.latitude ?? 13.0033,
        longitude: point.longitude ?? 77.5694,
        image_url: point.image_url || "",
        daily_flower_kg: point.daily_flower_kg || 0,
        collection_frequency: point.collection_frequency || "Daily Morning (7:00 AM - 9:00 AM)",
        sort_order: point.sort_order ?? mapPoints.length + 1,
        is_active: point.is_active ?? true
      });
    } else {
      setEditingPoint(null);
      setMapPointForm({
        name: "",
        area: "Malleshwaram",
        address: "",
        latitude: 13.0033,
        longitude: 77.5694,
        image_url: "",
        daily_flower_kg: 0,
        collection_frequency: "Daily Morning (7:00 AM - 9:00 AM)",
        sort_order: mapPoints.length + 1,
        is_active: true
      });
    }
    setMapModalOpen(true);
  }

  async function handleSaveMapPoint() {
    if (!mapPointForm.name.trim()) {
      toast.error("Temple name is required");
      return;
    }
    try {
      if (editingPoint) {
        const { error } = await supabase
          .from("gb_collection_points")
          .update(mapPointForm)
          .eq("id", editingPoint.id);
        if (error) throw error;
        toast.success("Temple collection point updated");
      } else {
        const { error } = await supabase
          .from("gb_collection_points")
          .insert([mapPointForm]);
        if (error) throw error;
        toast.success("Temple collection point added");
      }
      setMapModalOpen(false);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Error saving temple point");
    }
  }

  async function handleDeleteMapPoint(id: string) {
    if (!confirm("Are you sure you want to remove this temple collection point?")) return;
    try {
      const { error } = await supabase
        .from("gb_collection_points")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setMapPoints((p) => p.filter((x) => x.id !== id));
      toast.success("Temple collection point removed");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete temple point");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-black text-[#FFB300] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FFB300]" />
          <p className="text-zinc-400 font-mono text-sm">
            Loading Greens & Browns Admin Hub...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-black w-full">
      <div className="flex-1 w-full min-w-0">
        <div className="min-h-screen bg-black text-white pt-10 pb-20 px-4 md:px-8">
          {/* Header */}
          <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="bg-[#FFB300]/10 text-[#FFB300] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-[#FFB300]/20 flex items-center gap-1.5 w-fit">
                <Leaf size={14} /> Greens & Browns Management
              </span>
              <h1 className="text-3xl font-extrabold mt-2 tracking-tight">
                Temple Flower Composting Portal
              </h1>
              <p className="text-xs text-zinc-400 mt-1">
                Edit hero headings, process flow, live stats, team, interactive collection map, and photo gallery.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="bg-[#141414] border border-white/10 px-4 py-2.5 rounded-xl text-center">
                <p className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider">
                  Temples (Map)
                </p>
                <p className="text-xl font-black text-[#FFB300]">{mapPoints.length}</p>
              </div>
              <div className="bg-[#141414] border border-white/10 px-4 py-2.5 rounded-xl text-center">
                <p className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider">
                  Team Members
                </p>
                <p className="text-xl font-black text-[#FFB300]">{team.length}</p>
              </div>
              <div className="bg-[#141414] border border-white/10 px-4 py-2.5 rounded-xl text-center">
                <p className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider">
                  Gallery Photos
                </p>
                <p className="text-xl font-black text-[#FFB300]">{gallery.length}</p>
              </div>
              <button
                onClick={fetchAllData}
                className="bg-[#141414] hover:bg-white/10 border border-white/10 p-3 rounded-xl text-zinc-400 hover:text-white transition-colors flex items-center justify-center"
                title="Refresh Content"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="max-w-7xl mx-auto flex flex-wrap gap-2 mb-8 bg-[#0A0A0A] p-1.5 rounded-xl border border-white/10">
            {[
              { id: "settings", label: "Page Content & Video", icon: Settings },
              {
                id: "steps",
                label: `6-Step Flow (${steps.length})`,
                icon: Layers
              },
              {
                id: "impact",
                label: `Impact & Monthly Data (${monthlyData.length})`,
                icon: Activity
              },
              {
                id: "map",
                label: `Temple Map Points (${mapPoints.length})`,
                icon: MapPin
              },
              {
                id: "team",
                label: `People Behind Project (${team.length})`,
                icon: UserCheck
              },
              {
                id: "gallery",
                label: `Photo Gallery (${gallery.length})`,
                icon: ImageIcon
              },
              {
                id: "participation",
                label: `Participation Cards (${participation.length})`,
                icon: HeartHandshake
              }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all text-xs md:text-sm font-semibold ${
                  activeTab === tab.id
                    ? "bg-[#FFB300] text-black shadow-lg shadow-[#FFB300]/20 font-bold"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: GLOBAL PAGE SETTINGS */}
          {activeTab === "settings" && (
            <div className="max-w-5xl mx-auto bg-[#0A0A0A] border border-white/10 rounded-2xl p-6 md:p-8 space-y-8 shadow-2xl">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-[#FFB300] flex items-center gap-2">
                    <Sparkles size={20} /> Hero & Core Problem Text
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Control headings, problem statements, and call-to-action buttons on the public page.
                  </p>
                </div>
                <button
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-6 py-2.5 rounded-xl font-bold text-xs shadow-lg shadow-[#FFB300]/20 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Save size={16} />
                  {savingSettings ? "Saving..." : "Save Page Settings"}
                </button>
              </div>

              {/* Branding & Logo */}
              <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-zinc-400">
                    Project Brand Name
                  </label>
                  <input
                    type="text"
                    value={settings.project_name || ""}
                    onChange={(e) =>
                      setSettings({ ...settings, project_name: e.target.value })
                    }
                    className="w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-[#FFB300] outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-zinc-400">
                    Logo Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://..."
                      value={settings.logo_url || ""}
                      onChange={(e) =>
                        setSettings({ ...settings, logo_url: e.target.value })
                      }
                      className="flex-1 bg-[#141414] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-[#FFB300] outline-none"
                    />
                    <label className="bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1.5 shrink-0">
                      <Upload size={14} className="text-[#FFB300]" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f)
                            handleImageUpload(f, (url) =>
                              setSettings({ ...settings, logo_url: url })
                            );
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Hero Section */}
              <div className="bg-[#141414] border border-white/10 p-5 rounded-2xl space-y-4">
                <h3 className="text-sm font-bold text-[#FFB300] uppercase tracking-wider">
                  Hero Section
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400 font-semibold">
                      Hero Subheading Badge
                    </label>
                    <input
                      type="text"
                      value={settings.hero_subheading || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          hero_subheading: e.target.value
                        })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400 font-semibold">
                      Hero Main Title
                    </label>
                    <input
                      type="text"
                      value={settings.hero_heading || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          hero_heading: e.target.value
                        })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none font-bold"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-zinc-400 font-semibold">
                    Hero Description Paragraph
                  </label>
                  <textarea
                    rows={3}
                    value={settings.hero_description || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero_description: e.target.value
                      })
                    }
                    className="w-full bg-black border border-white/10 rounded-lg p-3 text-xs text-white focus:border-[#FFB300] outline-none"
                  />
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400 font-semibold">
                      Primary CTA Button Text
                    </label>
                    <input
                      type="text"
                      value={settings.hero_cta_text || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          hero_cta_text: e.target.value
                        })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400 font-semibold">
                      Secondary CTA Button Text
                    </label>
                    <input
                      type="text"
                      value={settings.hero_cta_secondary_text || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          hero_cta_secondary_text: e.target.value
                        })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400 font-semibold">
                      Composting Cycle Duration
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 90 Days"
                      value={settings.composting_duration || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          composting_duration: e.target.value
                        })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-[#FFB300] font-bold focus:border-[#FFB300] outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-zinc-400 font-semibold">
                    Hero Showcase Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://..."
                      value={settings.hero_image_url || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          hero_image_url: e.target.value
                        })
                      }
                      className="flex-1 bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                    />
                    <label className="bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1">
                      <Upload size={13} className="text-[#FFB300]" /> Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f)
                            handleImageUpload(f, (url) =>
                              setSettings({ ...settings, hero_image_url: url })
                            );
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Problem Section */}
              <div className="bg-[#141414] border border-white/10 p-5 rounded-2xl space-y-4">
                <h3 className="text-sm font-bold text-[#FFB300] uppercase tracking-wider">
                  The Problem & Mission Statement
                </h3>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-400 font-semibold">
                    Problem Section Title
                  </label>
                  <input
                    type="text"
                    value={settings.problem_heading || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        problem_heading: e.target.value
                      })
                    }
                    className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-400 font-semibold">
                    Detailed Problem Explanation
                  </label>
                  <textarea
                    rows={4}
                    value={settings.problem_description || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        problem_description: e.target.value
                      })
                    }
                    className="w-full bg-black border border-white/10 rounded-lg p-3 text-xs text-white focus:border-[#FFB300] outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-400 font-semibold">
                    Highlighted Quote (Callout Box)
                  </label>
                  <input
                    type="text"
                    value={settings.problem_quote || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        problem_quote: e.target.value
                      })
                    }
                    className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-[#FFB300] focus:border-[#FFB300] outline-none"
                  />
                </div>
              </div>

              {/* Video Embed */}
              <div className="bg-[#141414] border border-white/10 p-5 rounded-2xl space-y-4">
                <h3 className="text-sm font-bold text-[#FFB300] uppercase tracking-wider flex items-center gap-2">
                  <Video size={16} /> Video Embed Section (Optional)
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400 font-semibold">
                      Video Title
                    </label>
                    <input
                      type="text"
                      value={settings.video_title || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          video_title: e.target.value
                        })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400 font-semibold">
                      Embed Video URL (YouTube / Vimeo / Loom)
                    </label>
                    <input
                      type="text"
                      placeholder="https://www.youtube.com/embed/..."
                      value={settings.video_url || ""}
                      onChange={(e) =>
                        setSettings({ ...settings, video_url: e.target.value })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Save Footer */}
              <div className="flex justify-end pt-4 border-t border-white/10">
                <button
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-8 py-3 rounded-xl font-bold text-sm shadow-lg shadow-[#FFB300]/20 transition-all flex items-center gap-2"
                >
                  <Save size={18} />
                  {savingSettings ? "Saving Settings..." : "Save All Page Settings"}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: 6-STEP PROCESS STEPS */}
          {activeTab === "steps" && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex justify-between items-center bg-[#0A0A0A] p-6 rounded-2xl border border-white/10">
                <div>
                  <h2 className="text-xl font-bold text-[#FFB300] flex items-center gap-2">
                    <Layers size={22} /> The 6-Step Composting Process
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Manage the step-by-step journey of temple flowers and leaf waste conversion.
                  </p>
                </div>
                <button
                  onClick={() => openStepModal()}
                  className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#FFB300]/20 transition-all flex items-center gap-2"
                >
                  <Plus size={16} /> Add Step
                </button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {steps.map((st) => (
                  <div
                    key={st.id}
                    className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-[#FFB300]/30 transition-all group"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono font-bold bg-[#FFB300]/10 text-[#FFB300] px-2.5 py-1 rounded-md border border-[#FFB300]/20">
                          Step 0{st.step_number}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            st.is_active
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-red-500/10 text-red-400 border border-red-500/20"
                          }`}
                        >
                          {st.is_active ? "Active" : "Hidden"}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white">{st.title}</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3">
                        {st.description}
                      </p>
                      {st.why_text && (
                        <p className="text-[11px] text-[#FFB300] bg-[#FFB300]/5 p-2 rounded-lg border border-[#FFB300]/10">
                          <strong>Why?</strong> {st.why_text}
                        </p>
                      )}
                      {st.image_url && (
                        <div className="aspect-video w-full rounded-xl overflow-hidden border border-white/10 mt-2">
                          <img
                            src={st.image_url}
                            alt={st.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-2 border-t border-white/5 pt-4 mt-4">
                      <button
                        onClick={() => openStepModal(st)}
                        className="bg-white/5 hover:bg-white/10 text-zinc-300 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5"
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteStep(st.id)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: IMPACT STATS & MONTHLY DATA */}
          {activeTab === "impact" && (
            <div className="max-w-6xl mx-auto space-y-10">
              {/* Highlight Counters */}
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-[#0A0A0A] p-6 rounded-2xl border border-white/10">
                  <div>
                    <h2 className="text-xl font-bold text-[#FFB300] flex items-center gap-2">
                      <Activity size={22} /> Key Metric Counters
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Display live milestone figures (e.g. 10,000+ KG Flower Waste Diverted).
                    </p>
                  </div>
                  <button
                    onClick={() => openStatModal()}
                    className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#FFB300]/20 transition-all flex items-center gap-2"
                  >
                    <Plus size={16} /> Add Counter
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {stats.map((st) => (
                    <div
                      key={st.id}
                      className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                            Order: #{st.sort_order}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              st.is_active
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-red-500/10 text-red-400"
                            }`}
                          >
                            {st.is_active ? "Active" : "Hidden"}
                          </span>
                        </div>
                        <div className="text-2xl font-black text-[#FFB300] font-mono">
                          {st.value}{" "}
                          <span className="text-xs text-zinc-400 uppercase font-sans">
                            {st.unit}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-300 mt-1 font-medium">{st.label}</p>
                      </div>
                      <div className="flex justify-end gap-2 border-t border-white/5 pt-3 mt-4">
                        <button
                          onClick={() => openStatModal(st)}
                          className="text-zinc-400 hover:text-white p-1"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteStat(st.id)}
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Monthly Ledger */}
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-[#0A0A0A] p-6 rounded-2xl border border-white/10">
                  <div>
                    <h2 className="text-xl font-bold text-[#FFB300] flex items-center gap-2">
                      <Calendar size={22} /> Monthly Composting Ledger
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Log monthly collection (KG) and diversion weights.
                    </p>
                  </div>
                  <button
                    onClick={() => openMonthlyModal()}
                    className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#FFB300]/20 transition-all flex items-center gap-2"
                  >
                    <Plus size={16} /> Add Monthly Log
                  </button>
                </div>
                <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-black/60 text-zinc-400 text-xs uppercase tracking-wider border-b border-white/10">
                      <tr>
                        <th className="px-6 py-4 font-bold">Year / Month</th>
                        <th className="px-6 py-4 font-bold">Waste Collected (KG)</th>
                        <th className="px-6 py-4 font-bold">Waste Diverted (KG)</th>
                        <th className="px-6 py-4 font-bold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                      {monthlyData.map((m) => (
                        <tr key={m.id} className="hover:bg-white/[0.02]">
                          <td className="px-6 py-4 font-bold text-white">
                            {m.month} {m.year}
                          </td>
                          <td className="px-6 py-4 font-mono text-[#FFB300] font-bold">
                            {m.waste_collected_kg} KG
                          </td>
                          <td className="px-6 py-4 font-mono text-emerald-400 font-bold">
                            {m.waste_diverted_kg} KG
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => openMonthlyModal(m)}
                              className="text-zinc-400 hover:text-white mr-3"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteMonthly(m.id)}
                              className="text-red-400 hover:text-red-300"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {monthlyData.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-6 py-8 text-center text-zinc-500 italic">
                            No monthly data logs recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: TEMPLE COLLECTION POINTS (MAP) */}
          {activeTab === "map" && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex justify-between items-center bg-[#0A0A0A] p-6 rounded-2xl border border-white/10">
                <div>
                  <h2 className="text-xl font-bold text-[#FFB300] flex items-center gap-2">
                    <MapPin size={22} /> Temple Collection Points & Map Pins
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Manage real temples with photos, addresses, daily flower weights, and GPS coordinates (Malleshwaram & expandable to any area).
                  </p>
                </div>
                <button
                  onClick={() => openMapModal()}
                  className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#FFB300]/20 transition-all flex items-center gap-2"
                >
                  <Plus size={16} /> Add Temple Point
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mapPoints.map((point) => (
                  <div
                    key={point.id}
                    className="bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#FFB300]/30 transition-all group"
                  >
                    <div>
                      <div className="aspect-[16/10] relative w-full bg-zinc-900 overflow-hidden">
                        {point.image_url ? (
                          <img
                            src={point.image_url}
                            alt={point.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-zinc-600">
                            <MapPin size={36} className="text-[#FFB300]/40 mb-1" />
                            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">No Photo</span>
                          </div>
                        )}
                        <span className="absolute top-2.5 left-2.5 bg-[#FFB300] text-black text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full shadow">
                          {point.area || "Malleshwaram"}
                        </span>
                        <span
                          className={`absolute top-2.5 right-2.5 text-[9px] font-bold uppercase px-2 py-0.5 rounded shadow ${
                            point.is_active
                              ? "bg-emerald-500/90 text-black"
                              : "bg-red-500/90 text-white"
                          }`}
                        >
                          {point.is_active ? "Active" : "Hidden"}
                        </span>
                      </div>
                      <div className="p-4 space-y-2">
                        <h3 className="text-base font-bold text-white group-hover:text-[#FFB300] transition-colors leading-snug">
                          {point.name}
                        </h3>
                        {point.address && (
                          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                            {point.address}
                          </p>
                        )}
                        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 bg-white/5 p-2 rounded-lg border border-white/5">
                          <span>GPS: {Number(point.latitude).toFixed(4)}, {Number(point.longitude).toFixed(4)}</span>
                          {point.daily_flower_kg ? (
                            <span className="text-[#FFB300] font-bold">~{point.daily_flower_kg} KG/d</span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 p-4 pt-2 border-t border-white/5">
                      <button
                        onClick={() => openMapModal(point)}
                        className="bg-white/5 hover:bg-white/10 text-zinc-300 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteMapPoint(point.id)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                ))}

                {mapPoints.length === 0 && (
                  <div className="col-span-full py-12 text-center bg-[#0A0A0A] border border-dashed border-white/10 rounded-2xl p-8">
                    <MapPin size={36} className="mx-auto text-zinc-600 mb-3" />
                    <p className="text-zinc-400 text-sm font-semibold">
                      No temple collection points added yet.
                    </p>
                    <p className="text-zinc-500 text-xs mt-1">
                      Click &ldquo;Add Temple Point&rdquo; to place pins on the live interactive map.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: PEOPLE BEHIND THIS PROJECT (TEAM) */}
          {activeTab === "team" && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex justify-between items-center bg-[#0A0A0A] p-6 rounded-2xl border border-white/10">
                <div>
                  <h2 className="text-xl font-bold text-[#FFB300] flex items-center gap-2">
                    <UserCheck size={22} /> People Behind This Project
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Manage team leaders, composting specialists, operations managers, and volunteers for Greens & Browns.
                  </p>
                </div>
                <button
                  onClick={() => openTeamModal()}
                  className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#FFB300]/20 transition-all flex items-center gap-2"
                >
                  <Plus size={16} /> Add Team Member
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {team.map((member) => (
                  <div
                    key={member.id}
                    className="bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#FFB300]/30 transition-all group"
                  >
                    <div>
                      <div className="aspect-[4/5] relative w-full bg-zinc-900 overflow-hidden">
                        {member.image_url ? (
                          <img
                            src={member.image_url}
                            alt={member.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-600">
                            <Users size={48} />
                          </div>
                        )}
                        <span
                          className={`absolute top-2.5 right-2.5 text-[9px] font-bold uppercase px-2 py-0.5 rounded shadow ${
                            member.is_active
                              ? "bg-emerald-500/90 text-black"
                              : "bg-red-500/90 text-white"
                          }`}
                        >
                          {member.is_active ? "Active" : "Hidden"}
                        </span>
                        <span className="absolute bottom-2.5 left-2.5 bg-black/80 backdrop-blur-md text-[#FFB300] text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-white/10">
                          #{member.sort_order}
                        </span>
                      </div>
                      <div className="p-4 space-y-1.5">
                        <h3 className="text-base font-bold text-white group-hover:text-[#FFB300] transition-colors">
                          {member.name}
                        </h3>
                        <p className="text-xs font-semibold text-[#FFB300]">
                          {member.role}
                        </p>
                        {member.bio && (
                          <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed mt-2">
                            {member.bio}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 p-4 pt-2 border-t border-white/5">
                      <button
                        onClick={() => openTeamModal(member)}
                        className="bg-white/5 hover:bg-white/10 text-zinc-300 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteTeam(member.id)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: PHOTO GALLERY */}
          {activeTab === "gallery" && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex justify-between items-center bg-[#0A0A0A] p-6 rounded-2xl border border-white/10">
                <div>
                  <h2 className="text-xl font-bold text-[#FFB300] flex items-center gap-2">
                    <ImageIcon size={22} /> On-Site Activity Gallery
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Display real photographs of temple flower segregation, shredding, and compost beds.
                  </p>
                </div>
                <button
                  onClick={() => openGalleryModal()}
                  className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#FFB300]/20 transition-all flex items-center gap-2"
                >
                  <Plus size={16} /> Add Photo
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {gallery.map((g) => (
                  <div
                    key={g.id}
                    className="bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden relative group flex flex-col justify-between"
                  >
                    <div className="aspect-square relative w-full bg-zinc-900">
                      <img
                        src={g.image_url}
                        alt={g.caption || "Greens and Browns activity"}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 bg-[#FFB300] text-black text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow">
                        {g.category}
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="text-xs text-zinc-300 line-clamp-2">{g.caption || "No caption"}</p>
                      <div className="flex justify-end gap-2 mt-3 pt-2 border-t border-white/5">
                        <button
                          onClick={() => openGalleryModal(g)}
                          className="p-1 text-zinc-400 hover:text-white"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteGallery(g.id)}
                          className="p-1 text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: PARTICIPATION CARDS */}
          {activeTab === "participation" && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex justify-between items-center bg-[#0A0A0A] p-6 rounded-2xl border border-white/10">
                <div>
                  <h2 className="text-xl font-bold text-[#FFB300] flex items-center gap-2">
                    <HeartHandshake size={22} /> Participation & Partner Cards
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Manage callouts for Temples, RWAs, Apartments, and Volunteers.
                  </p>
                </div>
                <button
                  onClick={() => openPartModal()}
                  className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#FFB300]/20 transition-all flex items-center gap-2"
                >
                  <Plus size={16} /> Add Participation Card
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {participation.map((p) => (
                  <div
                    key={p.id}
                    className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-6 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{p.icon_emoji}</span>
                        <h3 className="font-bold text-white text-base">{p.title}</h3>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">{p.description}</p>
                      <div className="text-[11px] text-[#FFB300] font-mono bg-white/5 px-2.5 py-1 rounded w-fit">
                        Link: {p.cta_url}
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 border-t border-white/5 pt-4 mt-4">
                      <button
                        onClick={() => openPartModal(p)}
                        className="bg-white/5 hover:bg-white/10 text-zinc-300 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5"
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        onClick={() => handleDeletePart(p.id)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEMPLE MAP MODAL */}
          {mapModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
              <div className="bg-[#141414] border border-white/15 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <h3 className="text-lg font-bold text-[#FFB300]">
                    {editingPoint ? "Edit Temple Collection Point" : "Add Temple Collection Point"}
                  </h3>
                  <button onClick={() => setMapModalOpen(false)}>
                    <X size={18} className="text-zinc-400 hover:text-white" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Temple Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sri Kaadu Mallikarjuna Swamy Temple"
                      value={mapPointForm.name}
                      onChange={(e) =>
                        setMapPointForm({ ...mapPointForm, name: e.target.value })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Area / Sector *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Malleshwaram"
                        value={mapPointForm.area}
                        onChange={(e) =>
                          setMapPointForm({ ...mapPointForm, area: e.target.value })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-[#FFB300] focus:border-[#FFB300] outline-none font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Daily Intake (KG)
                      </label>
                      <input
                        type="number"
                        placeholder="e.g. 45"
                        value={mapPointForm.daily_flower_kg}
                        onChange={(e) =>
                          setMapPointForm({
                            ...mapPointForm,
                            daily_flower_kg: parseFloat(e.target.value) || 0
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-emerald-400 font-mono font-bold focus:border-[#FFB300] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-zinc-400 font-bold uppercase">
                        Full Address
                      </label>
                      <button
                        type="button"
                        onClick={handleAutoGeocode}
                        disabled={geocodingLoading || !mapPointForm.name}
                        className="text-[#FFB300] hover:underline text-[11px] font-bold flex items-center gap-1 disabled:opacity-40"
                      >
                        <Search size={12} />
                        {geocodingLoading ? "Locating..." : "Auto-Find GPS"}
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="e.g. 2nd Temple Street, Malleshwaram, Bengaluru 560003"
                      value={mapPointForm.address}
                      onChange={(e) =>
                        setMapPointForm({ ...mapPointForm, address: e.target.value })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        placeholder="13.0033"
                        value={mapPointForm.latitude}
                        onChange={(e) =>
                          setMapPointForm({
                            ...mapPointForm,
                            latitude: parseFloat(e.target.value) || 0
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-[#FFB300] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        placeholder="77.5694"
                        value={mapPointForm.longitude}
                        onChange={(e) =>
                          setMapPointForm({
                            ...mapPointForm,
                            longitude: parseFloat(e.target.value) || 0
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-[#FFB300] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Captured Temple / Bin Photo
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://..."
                        value={mapPointForm.image_url}
                        onChange={(e) =>
                          setMapPointForm({
                            ...mapPointForm,
                            image_url: e.target.value
                          })
                        }
                        className="flex-1 bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                      />
                      <label className="bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1 shrink-0">
                        <Upload size={13} className="text-[#FFB300]" /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f)
                              handleImageUpload(f, (url) =>
                                setMapPointForm({
                                  ...mapPointForm,
                                  image_url: url
                                })
                              );
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Sort Order
                      </label>
                      <input
                        type="number"
                        value={mapPointForm.sort_order}
                        onChange={(e) =>
                          setMapPointForm({
                            ...mapPointForm,
                            sort_order: parseInt(e.target.value) || 1
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white font-mono focus:border-[#FFB300] outline-none"
                      />
                    </div>
                    <div className="flex flex-col justify-end">
                      <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-lg px-3 py-2 h-[38px]">
                        <span className="text-zinc-400 font-bold uppercase text-[11px]">
                          Active on Map
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setMapPointForm({
                              ...mapPointForm,
                              is_active: !mapPointForm.is_active
                            })
                          }
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            mapPointForm.is_active ? "bg-[#FFB300]" : "bg-zinc-700"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-black shadow transition ${
                              mapPointForm.is_active ? "translate-x-4" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => setMapModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveMapPoint}
                    className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-5 py-2 rounded-lg text-xs font-bold shadow-lg"
                  >
                    Save Temple Point
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TEAM MODAL */}
          {teamModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
              <div className="bg-[#141414] border border-white/15 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <h3 className="text-lg font-bold text-[#FFB300]">
                    {editingTeam ? "Edit Team Member" : "Add Team Member"}
                  </h3>
                  <button onClick={() => setTeamModalOpen(false)}>
                    <X size={18} className="text-zinc-400 hover:text-white" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Kumar"
                      value={teamForm.name}
                      onChange={(e) =>
                        setTeamForm({ ...teamForm, name: e.target.value })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none font-bold"
                    />
                  </div>
                  <div>
<label className="block text-zinc-400 mb-1 font-bold uppercase">
  Role / Designation (Optional)
</label>
<input
  type="text"
  placeholder="e.g. Project Director & Composting Lead"
  value={teamForm.role}
  onChange={(e) =>
    setTeamForm({ ...teamForm, role: e.target.value })
  }
  className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-[#FFB300] focus:border-[#FFB300] outline-none font-semibold"
/>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Short Bio / Note (Optional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Environmental engineer with 8+ years experience in decentralized waste management..."
                      value={teamForm.bio}
                      onChange={(e) =>
                        setTeamForm({ ...teamForm, bio: e.target.value })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-[#FFB300] outline-none leading-relaxed"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Photo URL or Upload
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://..."
                        value={teamForm.image_url}
                        onChange={(e) =>
                          setTeamForm({
                            ...teamForm,
                            image_url: e.target.value
                          })
                        }
                        className="flex-1 bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                      />
                      <label className="bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1 shrink-0">
                        <Upload size={13} className="text-[#FFB300]" /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f)
                              handleImageUpload(f, (url) =>
                                setTeamForm({
                                  ...teamForm,
                                  image_url: url
                                })
                              );
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Sort Order
                      </label>
                      <input
                        type="number"
                        value={teamForm.sort_order}
                        onChange={(e) =>
                          setTeamForm({
                            ...teamForm,
                            sort_order: parseInt(e.target.value) || 1
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white font-mono focus:border-[#FFB300] outline-none"
                      />
                    </div>
                    <div className="flex flex-col justify-end">
                      <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-lg px-3 py-2 h-[38px]">
                        <span className="text-zinc-400 font-bold uppercase text-[11px]">
                          Active
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setTeamForm({
                              ...teamForm,
                              is_active: !teamForm.is_active
                            })
                          }
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            teamForm.is_active ? "bg-[#FFB300]" : "bg-zinc-700"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-black shadow transition ${
                              teamForm.is_active ? "translate-x-4" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => setTeamModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveTeam}
                    className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-5 py-2 rounded-lg text-xs font-bold shadow-lg"
                  >
                    Save Member
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP MODAL */}
          {stepModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
              <div className="bg-[#141414] border border-white/15 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <h3 className="text-lg font-bold text-[#FFB300]">
                    {editingStep ? "Edit Process Step" : "Add Process Step"}
                  </h3>
                  <button onClick={() => setStepModalOpen(false)}>
                    <X size={18} className="text-zinc-400 hover:text-white" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Step Number
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={stepForm.step_number}
                        onChange={(e) =>
                          setStepForm({
                            ...stepForm,
                            step_number: parseInt(e.target.value) || 1
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Sort Order
                      </label>
                      <input
                        type="number"
                        value={stepForm.sort_order}
                        onChange={(e) =>
                          setStepForm({
                            ...stepForm,
                            sort_order: parseInt(e.target.value) || 1
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Step Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Segregation & Sorting"
                      value={stepForm.title}
                      onChange={(e) =>
                        setStepForm({ ...stepForm, title: e.target.value })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Detailed Description
                    </label>
                    <textarea
                      rows={3}
                      value={stepForm.description}
                      onChange={(e) =>
                        setStepForm({ ...stepForm, description: e.target.value })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-[#FFB300] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Why Text (Scientific / Practical reason)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Removes plastics and non-biodegradable threads"
                      value={stepForm.why_text}
                      onChange={(e) =>
                        setStepForm({ ...stepForm, why_text: e.target.value })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-[#FFB300] focus:border-[#FFB300] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Step Photo URL (Optional)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://..."
                        value={stepForm.image_url}
                        onChange={(e) =>
                          setStepForm({ ...stepForm, image_url: e.target.value })
                        }
                        className="flex-1 bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                      />
                      <label className="bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1 shrink-0">
                        <Upload size={13} className="text-[#FFB300]" /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f)
                              handleImageUpload(f, (url) =>
                                setStepForm({ ...stepForm, image_url: url })
                              );
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-lg px-3 py-2">
                    <span className="text-zinc-400 font-bold uppercase">
                      Active on Website
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setStepForm({
                          ...stepForm,
                          is_active: !stepForm.is_active
                        })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        stepForm.is_active ? "bg-[#FFB300]" : "bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-black shadow transition ${
                          stepForm.is_active ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => setStepModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveStep}
                    className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-5 py-2 rounded-lg text-xs font-bold shadow-lg"
                  >
                    Save Step
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAT MODAL */}
          {statModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
              <div className="bg-[#141414] border border-white/15 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <h3 className="text-lg font-bold text-[#FFB300]">
                    {editingStat ? "Edit Stat Counter" : "Add Stat Counter"}
                  </h3>
                  <button onClick={() => setStatModalOpen(false)}>
                    <X size={18} className="text-zinc-400 hover:text-white" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Metric Label
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Flower Waste Diverted"
                      value={statForm.label}
                      onChange={(e) =>
                        setStatForm({ ...statForm, label: e.target.value })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Value (Number or 0 for Auto)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 10000+ or 0"
                        value={statForm.value}
                        onChange={(e) =>
                          setStatForm({ ...statForm, value: e.target.value })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-[#FFB300] font-mono font-bold focus:border-[#FFB300] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Unit
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. KG or Tons"
                        value={statForm.unit}
                        onChange={(e) =>
                          setStatForm({ ...statForm, unit: e.target.value })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white uppercase focus:border-[#FFB300] outline-none font-bold"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => setStatModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveStat}
                    className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-5 py-2 rounded-lg text-xs font-bold shadow-lg"
                  >
                    Save Stat
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MONTHLY MODAL */}
          {monthlyModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
              <div className="bg-[#141414] border border-white/15 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <h3 className="text-lg font-bold text-[#FFB300]">
                    {editingMonthly ? "Edit Monthly Log" : "Add Monthly Log"}
                  </h3>
                  <button onClick={() => setMonthlyModalOpen(false)}>
                    <X size={18} className="text-zinc-400 hover:text-white" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Year
                      </label>
                      <input
                        type="number"
                        value={monthlyForm.year}
                        onChange={(e) =>
                          setMonthlyForm({
                            ...monthlyForm,
                            year: parseInt(e.target.value) || 2025
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white font-mono focus:border-[#FFB300] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Month
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. October"
                        value={monthlyForm.month}
                        onChange={(e) =>
                          setMonthlyForm({
                            ...monthlyForm,
                            month: e.target.value
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Collected (KG)
                      </label>
                      <input
                        type="number"
                        value={monthlyForm.waste_collected_kg}
                        onChange={(e) =>
                          setMonthlyForm({
                            ...monthlyForm,
                            waste_collected_kg: parseFloat(e.target.value) || 0
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-[#FFB300] font-mono font-bold focus:border-[#FFB300] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Diverted (KG)
                      </label>
                      <input
                        type="number"
                        value={monthlyForm.waste_diverted_kg}
                        onChange={(e) =>
                          setMonthlyForm({
                            ...monthlyForm,
                            waste_diverted_kg: parseFloat(e.target.value) || 0
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-emerald-400 font-mono font-bold focus:border-[#FFB300] outline-none"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => setMonthlyModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveMonthly}
                    className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-5 py-2 rounded-lg text-xs font-bold shadow-lg"
                  >
                    Save Monthly Data
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* GALLERY MODAL */}
          {galleryModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
              <div className="bg-[#141414] border border-white/15 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <h3 className="text-lg font-bold text-[#FFB300]">
                    {editingGallery ? "Edit Photo" : "Add Photo to Gallery"}
                  </h3>
                  <button onClick={() => setGalleryModalOpen(false)}>
                    <X size={18} className="text-zinc-400 hover:text-white" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Category
                    </label>
                    <select
                      value={galleryForm.category}
                      onChange={(e) =>
                        setGalleryForm({
                          ...galleryForm,
                          category: e.target.value
                        })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none"
                    >
                      <option value="Collection">Temple Collection</option>
                      <option value="Segregation">Segregation & Shredding</option>
                      <option value="Composting">Composting Beds</option>
                      <option value="Output">Finished Compost Soil</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Image URL or Upload
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://..."
                        value={galleryForm.image_url}
                        onChange={(e) =>
                          setGalleryForm({
                            ...galleryForm,
                            image_url: e.target.value
                          })
                        }
                        className="flex-1 bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                      />
                      <label className="bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1 shrink-0">
                        <Upload size={13} className="text-[#FFB300]" /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f)
                              handleImageUpload(f, (url) =>
                                setGalleryForm({
                                  ...galleryForm,
                                  image_url: url
                                })
                              );
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Caption
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Flower separation at Malleshwaram temple..."
                      value={galleryForm.caption}
                      onChange={(e) =>
                        setGalleryForm({
                          ...galleryForm,
                          caption: e.target.value
                        })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => setGalleryModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveGallery}
                    className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-5 py-2 rounded-lg text-xs font-bold shadow-lg"
                  >
                    Save Photo
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PARTICIPATION MODAL */}
          {partModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
              <div className="bg-[#141414] border border-white/15 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <h3 className="text-lg font-bold text-[#FFB300]">
                    {editingPart ? "Edit Card" : "Add Participation Card"}
                  </h3>
                  <button onClick={() => setPartModalOpen(false)}>
                    <X size={18} className="text-zinc-400 hover:text-white" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Emoji
                      </label>
                      <input
                        type="text"
                        value={partForm.icon_emoji}
                        onChange={(e) =>
                          setPartForm({
                            ...partForm,
                            icon_emoji: e.target.value
                          })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-center text-lg focus:border-[#FFB300] outline-none"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Card Title
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Temples & Trusts"
                        value={partForm.title}
                        onChange={(e) =>
                          setPartForm({ ...partForm, title: e.target.value })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[#FFB300] outline-none font-bold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1 font-bold uppercase">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={partForm.description}
                      onChange={(e) =>
                        setPartForm({
                          ...partForm,
                          description: e.target.value
                        })
                      }
                      className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-[#FFB300] outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Button Label
                      </label>
                      <input
                        type="text"
                        value={partForm.cta_text}
                        onChange={(e) =>
                          setPartForm({ ...partForm, cta_text: e.target.value })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-bold uppercase">
                        Button Link URL
                      </label>
                      <input
                        type="text"
                        value={partForm.cta_url}
                        onChange={(e) =>
                          setPartForm({ ...partForm, cta_url: e.target.value })
                        }
                        className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#FFB300] outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => setPartModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSavePart}
                    className="bg-[#FFB300] hover:bg-[#FFCA28] text-black px-5 py-2 rounded-lg text-xs font-bold shadow-lg"
                  >
                    Save Card
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <Sidebar />
    </div>
  );
}
