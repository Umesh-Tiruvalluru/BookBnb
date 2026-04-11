"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  amenitiesApi,
  propertiesApi,
  type Amenity,
  type Property,
} from "@/lib/api-client";
import { AdminRoute } from "@/components/auth/protected-route";
import {
  Plus, Trash2, Pencil, Upload, X, ImageIcon, Loader2,
} from "lucide-react";
import { toast } from "sonner";

const createPropertySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  location: z.string().min(1, "Location is required"),
  price_per_night: z.coerce.number().positive("Must be greater than 0"),
  max_guests: z.coerce.number().int().positive("Must be at least 1"),
  image_url: z.string().optional(),
});

type CreatePropertyForm = z.infer<typeof createPropertySchema>;

export default function AdminPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({
    id: "", title: "", description: "", location: "", price_per_night: "", max_guests: "",
  });

  const [uploadingFor, setUploadingFor] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [newAmenityName, setNewAmenityName] = useState("");
  const [isAmenitySubmitting, setIsAmenitySubmitting] = useState(false);
  const [selectedAmenityIds, setSelectedAmenityIds] = useState<Record<string, Set<string>>>({});

  const [propertyAmenities, setPropertyAmenities] = useState<Record<string, Set<string>>>({});

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  const {
    register, handleSubmit, reset, formState: { errors, isSubmitting },
  } = useForm<CreatePropertyForm>({
    resolver: zodResolver(createPropertySchema),
  });

  const loadPropertyAmenities = useCallback(async (props: Property[]) => {
    const map: Record<string, Set<string>> = {};
    await Promise.all(
      props.map(async (p) => {
        try {
          const detail = await propertiesApi.getById(p.id);
          const ids = (detail.data.amenities || []).map((a) => a.amenity_id);
          map[p.id] = new Set(ids);
        } catch {
          map[p.id] = new Set();
        }
      })
    );
    setPropertyAmenities(map);
  }, []);

  useEffect(() => {
    Promise.all([loadProperties(), loadAmenities()]).finally(() => setIsLoading(false));
  }, []);

  const loadProperties = async () => {
    try {
      const res = await propertiesApi.getAll();
      const props = res.data || [];
      setProperties(props);
      loadPropertyAmenities(props);
    } catch {
    }
  };

  const loadAmenities = async () => {
    try {
      const res = await amenitiesApi.getAll();
      setAmenities(res.data || []);
    } catch {
    }
  };

  const onCreateProperty = async (data: CreatePropertyForm) => {
    setError("");
    try {
      await propertiesApi.create({
        title: data.title, description: data.description,
        location: data.location, price_per_night: data.price_per_night,
        max_guests: data.max_guests, image_url: data.image_url || undefined,
      });
      reset();
      setShowForm(false);
      await loadProperties();
      toast.success("Property created");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create property");
      toast.error("Failed to create property");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await propertiesApi.delete(deleteTarget.id);
      setProperties((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success("Property deleted");
    } catch {
      toast.error("Failed to delete property");
    } finally {
      setDeleteTarget(null);
    }
  };

  const startEdit = (p: Property) => {
    setEditingId(p.id);
    setEditData({
      id: p.id, title: p.title, description: "", location: p.location,
      price_per_night: String(p.price_per_night), max_guests: String(p.max_guests),
    });
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setEditData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      await propertiesApi.update({
        id: editData.id, title: editData.title, description: editData.description,
        location: editData.location, price_per_night: parseFloat(editData.price_per_night),
        max_guests: parseInt(editData.max_guests),
      });
      setEditingId(null);
      await loadProperties();
      toast.success("Property updated");
    } catch {
      toast.error("Failed to update property");
    }
  };

  const handleFileUpload = async (propertyId: string, file: File) => {
    setUploadingFor(propertyId);
    try {
      await propertiesApi.uploadImage(propertyId, file);
      await loadProperties();
      toast.success("Image uploaded");
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setUploadingFor(null);
    }
  };

  const toggleAmenitySelected = (propertyId: string, amenityId: string) => {
    setSelectedAmenityIds((prev) => {
      const current = new Set(prev[propertyId] ?? []);
      if (current.has(amenityId)) current.delete(amenityId);
      else current.add(amenityId);
      return { ...prev, [propertyId]: current };
    });
  };

  const addAmenitiesToProperty = async (propertyId: string) => {
    const selected = Array.from(selectedAmenityIds[propertyId] ?? []);
    if (selected.length === 0) return;
    try {
      await amenitiesApi.addToProperty(propertyId, selected);
      setSelectedAmenityIds((prev) => ({ ...prev, [propertyId]: new Set() }));
      await loadProperties();
      toast.success("Amenities assigned");
    } catch {
      toast.error("Failed to assign amenities");
    }
  };

  const createAmenity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAmenityName.trim()) return;
    setIsAmenitySubmitting(true);
    try {
      await amenitiesApi.create({ name: newAmenityName.trim() });
      setNewAmenityName("");
      await loadAmenities();
      toast.success("Amenity created");
    } catch {
      toast.error("Failed to create amenity");
    } finally {
      setIsAmenitySubmitting(false);
    }
  };

  const getUnassignedAmenities = (propertyId: string) => {
    const assigned = propertyAmenities[propertyId] ?? new Set();
    return amenities.filter((a) => !assigned.has(a.amenity_id));
  };

  return (
    <AdminRoute>
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteTarget(null)} />
          <div className="relative bg-white p-8 max-w-md w-full mx-4 border border-[#060606]/10 shadow-xl">
            <h3 className="font-heading text-xl mb-2">Delete Property</h3>
            <p className="text-sm text-[#060606]/60 mb-6">
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button className="btn-outlined !py-2 !px-5" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn-danger !py-2 !px-5" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
          <div>
            <p className="section-label mb-3">Admin</p>
            <h1 className="font-heading text-3xl md:text-4xl">Dashboard</h1>
            <p className="text-[#060606]/50 mt-1 text-sm">Manage properties and amenities</p>
          </div>
          <button
            className={showForm ? "btn-outlined flex items-center gap-2" : "btn-filled flex items-center gap-2"}
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? <><X className="h-4 w-4" /> Cancel</> : <><Plus className="h-4 w-4" /> Add Property</>}
          </button>
        </div>

        {showForm && (
          <div className="border border-[#060606]/10 p-8 mb-10">
            <p className="section-label mb-3">New Property</p>
            <h3 className="font-heading text-xl mb-6">Create Property</h3>
            <form onSubmit={handleSubmit(onCreateProperty)} className="space-y-5">
              {error && (
                <div className="bg-[#dc2626]/5 text-[#dc2626] px-4 py-3 text-sm border-l-2 border-[#dc2626]">{error}</div>
              )}
              <div className="space-y-1">
                <label htmlFor="title" className="text-xs font-medium uppercase tracking-wide text-[#060606]/60">Title</label>
                <input id="title" placeholder="Cozy Beach House" className="input-underline" {...register("title")} />
                {errors.title && <p className="text-sm text-[#dc2626]">{errors.title.message}</p>}
              </div>
              <div className="space-y-1">
                <label htmlFor="description" className="text-xs font-medium uppercase tracking-wide text-[#060606]/60">Description</label>
                <textarea id="description" placeholder="Describe the property..." className="input-underline min-h-[80px] resize-y" {...register("description")} />
                {errors.description && <p className="text-sm text-[#dc2626]">{errors.description.message}</p>}
              </div>
              <div className="space-y-1">
                <label htmlFor="location" className="text-xs font-medium uppercase tracking-wide text-[#060606]/60">Location</label>
                <input id="location" placeholder="Goa, India" className="input-underline" {...register("location")} />
                {errors.location && <p className="text-sm text-[#dc2626]">{errors.location.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label htmlFor="price" className="text-xs font-medium uppercase tracking-wide text-[#060606]/60">Price per Night ($)</label>
                  <input id="price" type="number" step="0.01" placeholder="99.99" className="input-underline" {...register("price_per_night")} />
                  {errors.price_per_night && <p className="text-sm text-[#dc2626]">{errors.price_per_night.message}</p>}
                </div>
                <div className="space-y-1">
                  <label htmlFor="guests" className="text-xs font-medium uppercase tracking-wide text-[#060606]/60">Max Guests</label>
                  <input id="guests" type="number" min="1" placeholder="4" className="input-underline" {...register("max_guests")} />
                  {errors.max_guests && <p className="text-sm text-[#dc2626]">{errors.max_guests.message}</p>}
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="image_url" className="text-xs font-medium uppercase tracking-wide text-[#060606]/60">Thumbnail URL (optional)</label>
                <input id="image_url" placeholder="https://..." className="input-underline" {...register("image_url")} />
              </div>
              <button type="submit" className="btn-filled w-full" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Property"}
              </button>
            </form>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse border-b border-[#060606]/10 pb-6">
                  <div className="flex justify-between">
                    <div className="space-y-2">
                      <div className="h-5 w-48 bg-[#ebebeb]" />
                      <div className="h-4 w-32 bg-[#ebebeb]" />
                      <div className="h-4 w-40 bg-[#ebebeb]" />
                    </div>
                    <div className="flex gap-2">
                      <div className="h-8 w-16 bg-[#ebebeb]" />
                      <div className="h-8 w-20 bg-[#ebebeb]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-4 animate-pulse">
              <div className="h-6 w-32 bg-[#ebebeb]" />
              <div className="h-10 w-full bg-[#ebebeb]" />
              <div className="h-6 w-28 bg-[#ebebeb] mt-6" />
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-7 w-20 bg-[#ebebeb]" />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-0">
              {properties.length === 0 ? (
                <div className="text-center py-16 text-[#060606]/40">
                  No properties yet. Create one above.
                </div>
              ) : (
                properties.map((property) => {
                  const unassigned = getUnassignedAmenities(property.id);
                  const assigned = propertyAmenities[property.id] ?? new Set();
                  const assignedList = amenities.filter((a) => assigned.has(a.amenity_id));

                  return (
                    <div key={property.id} className="border-b border-[#060606]/10 py-6 first:pt-0">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-heading text-lg font-semibold">{property.title}</h3>
                          <p className="text-sm text-[#060606]/50">{property.location}</p>
                          <div className="flex gap-4 mt-2 text-sm text-[#060606]/60">
                            <span>${property.price_per_night}/night</span>
                            <span>{property.max_guests} guests</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {editingId === property.id ? (
                            <>
                              <button className="btn-filled !py-2 !px-4 !text-[0.65rem]" onClick={saveEdit}>Save</button>
                              <button className="btn-outlined !py-2 !px-4 !text-[0.65rem]" onClick={() => setEditingId(null)}>Cancel</button>
                            </>
                          ) : (
                            <>
                              <button
                                className="btn-outlined !py-2 !px-4 !text-[0.65rem] flex items-center gap-1.5"
                                onClick={() => startEdit(property)}
                              >
                                <Pencil className="h-3.5 w-3.5" /> Edit
                              </button>
                              <button
                                className="btn-danger !py-2 !px-4 !text-[0.65rem] flex items-center gap-1.5"
                                onClick={() => setDeleteTarget({ id: property.id, title: property.title })}
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {editingId === property.id && (
                        <div className="space-y-3 bg-[#ebebeb]/50 p-5 mt-4">
                          <input name="title" value={editData.title} onChange={handleEditChange} placeholder="Title" className="input-underline" />
                          <textarea name="description" value={editData.description} onChange={handleEditChange} placeholder="Description" className="input-underline min-h-[60px] resize-y" />
                          <input name="location" value={editData.location} onChange={handleEditChange} placeholder="Location" className="input-underline" />
                          <div className="grid grid-cols-2 gap-4">
                            <input name="price_per_night" type="number" step="0.01" value={editData.price_per_night} onChange={handleEditChange} placeholder="Price" className="input-underline" />
                            <input name="max_guests" type="number" value={editData.max_guests} onChange={handleEditChange} placeholder="Guests" className="input-underline" />
                          </div>
                        </div>
                      )}

                      <div className="mt-4">
                        <h4 className="text-xs font-medium uppercase tracking-wide text-[#060606]/60 mb-3 flex items-center gap-2">
                          <ImageIcon className="h-3.5 w-3.5" /> Images
                        </h4>
                        <input
                          ref={(el) => { fileInputRefs.current[property.id] = el; }}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(property.id, file);
                            e.target.value = "";
                          }}
                        />
                        <button
                          className="btn-outlined !py-2 !px-4 !text-[0.65rem] flex items-center gap-1.5"
                          disabled={uploadingFor === property.id}
                          onClick={() => fileInputRefs.current[property.id]?.click()}
                        >
                          {uploadingFor === property.id ? (
                            <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...</>
                          ) : (
                            <><Upload className="h-3.5 w-3.5" /> Upload Image</>
                          )}
                        </button>

                        {property.thumbnail_url?.Valid && (
                          <div className="mt-3">
                            <img
                              src={property.thumbnail_url.String}
                              alt="Thumbnail"
                              className="h-20 w-32 object-cover border border-[#060606]/10"
                            />
                          </div>
                        )}
                      </div>

                      {assignedList.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xs font-medium uppercase tracking-wide text-[#060606]/60 mb-2">Current Amenities</h4>
                          <div className="flex flex-wrap gap-1.5">
                            {assignedList.map((a) => (
                              <span key={a.amenity_id} className="px-2.5 py-1 bg-[#25be5f]/10 text-[#25be5f] text-xs font-medium">
                                {a.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {unassigned.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xs font-medium uppercase tracking-wide text-[#060606]/60 mb-3">Assign Amenities</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-auto pr-2">
                            {unassigned.map((a) => {
                              const checked = selectedAmenityIds[property.id]?.has(a.amenity_id) ?? false;
                              return (
                                <label key={a.amenity_id} className="flex items-center gap-2 text-sm cursor-pointer">
                                  <input
                                    type="checkbox"
                                    className="accent-[#25be5f]"
                                    checked={checked}
                                    onChange={() => toggleAmenitySelected(property.id, a.amenity_id)}
                                  />
                                  <span>{a.name}</span>
                                </label>
                              );
                            })}
                          </div>
                          <button
                            className="btn-filled !py-2 !px-4 !text-[0.65rem] mt-3"
                            onClick={() => addAmenitiesToProperty(property.id)}
                            disabled={!(selectedAmenityIds[property.id]?.size > 0)}
                          >
                            Add Selected
                          </button>
                        </div>
                      )}

                      {unassigned.length === 0 && assignedList.length > 0 && (
                        <p className="mt-3 text-xs text-[#060606]/30">All amenities assigned</p>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="space-y-8">
              <div className="border border-[#060606]/10 p-6">
                <p className="section-label mb-4">Create Amenity</p>
                <form className="flex gap-3" onSubmit={createAmenity}>
                  <input
                    placeholder="Amenity name"
                    value={newAmenityName}
                    onChange={(e) => setNewAmenityName(e.target.value)}
                    className="input-underline flex-1"
                  />
                  <button type="submit" className="btn-filled !py-2 !px-4 !text-[0.65rem]" disabled={isAmenitySubmitting}>
                    {isAmenitySubmitting ? "..." : "Add"}
                  </button>
                </form>
              </div>
              <div className="border border-[#060606]/10 p-6">
                <p className="section-label mb-4">All Amenities</p>
                {amenities.length === 0 ? (
                  <p className="text-sm text-[#060606]/40">No amenities yet</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {amenities.map((a) => (
                      <span key={a.amenity_id} className="px-3 py-1 border border-[#060606]/10 text-sm bg-[#ebebeb]/50">
                        {a.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminRoute>
  );
}
