import React, { useState, useEffect, useRef } from "react";
import {
  Paper,
  Text,
  Box,
  Grid,
  Button,
  TextInput,
  NumberInput,
  Flex,
  ThemeIcon,
  Input,
  Loader,
  Tooltip,
  Select,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import "dayjs/locale/en";
import { Dropzone } from "@mantine/dropzone";
import {
  IconArrowLeft,
  IconArrowRight,
  IconDeviceFloppy,
  IconX,
  IconPlus,
} from "@tabler/icons-react";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { useNavigate } from "react-router-dom";
import {
  useGetPropertyTimeline,
  useCreatePropertyTimeline,
  useUpdatePropertyMilestone,
  useDeletePropertyMilestone,
} from "../../hooks/useProperties";
import { uploadFilesToAWS, uploadMultipleFilesToAWS } from "../../utils/awsHelper";
import InfoHeading from "../shared/InfoHeading";
import classes from "../../styles/Demo.module.css";
import classesBtn from "../../styles/Button.module.css";
import BasicHeading from "../shared/BasicHeading";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";
import { IoChevronDown } from "react-icons/io5";

const TimelineStep = ({ propertyId, onNext, onBack }) => {
  const navigate = useNavigate();
  const { data: existingTimeline = [], isLoading, refetch } = useGetPropertyTimeline(propertyId);
  const createTimeline = useCreatePropertyTimeline();
  const updateMilestone = useUpdatePropertyMilestone();
  const deleteMilestone = useDeletePropertyMilestone();

  const initialValuesRef = useRef(null);
  const [uploading, setUploading] = useState({}); // { "<milestoneIdx>-<docKey>": true }
  const [hasFormErrors, setHasFormErrors] = useState(false);

  // Hook to close dropdowns on scroll - returns a function to get props for each dropdown
  const getDropdownProps = useCloseDropdownOnScroll();

  // -----------------------------------------------------------------------
  //  Milestone templates (fields + documents)
  // -----------------------------------------------------------------------
  const milestoneTemplates = {
    "Land Acquisition": {
      label: "Land Acquisition",
      fields: {
        completionDate: { label: "Completion Date", type: "date", required: true, icon: "/icons/calendar.svg" },
        plotNumber: { label: "Plot Number", type: "text", required: true, icon: "/icons/hashtag.svg", maxLength: 15
         },
      },
      documents: [
        { label: "Ownership Certificate", key: "ownershipCertificate", max: 1 },
        { label: "Purchase Agreement", key: "purchaseAgreement", max: 1 },
      ],
    },
    "Designing & Planning": {
      label: "Designing & Planning",
      fields: {
        startDate: { label: "Start Date", type: "date", required: true, icon: "/icons/calendar.svg" },
        completionDate: { label: "Completion Date", type: "date", required: true, icon: "/icons/calendar.svg" },
        architectName: { label: "Architect Name", type: "text", required: true, icon: "/icons/user.svg", maxLength: 20 },
      },
      documents: [
        { label: "Architectural Plans", key: "architecturalPlans", max: 1 },
        { label: "Engineering Plans", key: "engineeringPlans", max: 1 },
        { label: "Municipality / Authority Pre-Approval", key: "preApproval", max: 1 },
      ],
    },
    "Permits & Approval": {
      label: "Permits & Approval",
      fields: {
        completionDate: { label: "Completion Date", type: "date", required: true, icon: "/icons/calendar.svg" },
        permitNumber: { label: "Permit Number", type: "text", required: true, icon: "/icons/hashtag.svg", maxLength: 20 },
        approvalAuthorityName: { label: "Approval Authority Name", type: "text", required: true, icon: "/icons/building.svg", maxLength: 20 },
      },
      documents: [
        { label: "Building Permit", key: "buildingPermit", max: 1 },
        { label: "Environmental / Utility Approvals", key: "environmentalApprovals", max: 1 },
      ],
    },
    "Construction Start": {
      label: "Construction Start",
      fields: {
        completionDate: { label: "Completion Date", type: "date", required: true, icon: "/icons/calendar.svg" },
        contractorName: { label: "Contractor Name", type: "text", required: true, icon: "/icons/user.svg", maxLength: 20 },
        plannedBudget: { label: "Planned Budget", type: "number", required: true, icon: "/icons/dollar.svg", maxLength: 9 },
      },
      documents: [
        { label: "Contractor Agreement", key: "contractorAgreement", max: 1 },
        { label: "Insurance Certificate", key: "insuranceCertificate", max: 1 },
        { label: "Construction Schedule", key: "constructionSchedule", max: 1 },
      ],
    },
    "Construction Progress": {
      label: "Construction Progress",
      fields: {
        startDate: { label: "Start Date", type: "date", required: true, icon: "/icons/calendar.svg" },
        completionDate: { label: "Completion Date", type: "date", required: true, icon: "/icons/calendar.svg" },
        stageName: { label: "Stage", type: "select", required: true, icon: "/icons/Tick.png", options: [
          "Planning",
          "Designing",
          "Pre-Construction",
          "Under Construction",
          "Structural Work",
          "Finishing Stage",
          "Near Completion",
          "Completed",
          "Ready for Handover",
          "Delivered / Occupied",
        ] },
        progressPercentage: { label: "Progress Percentage", type: "number", required: true, icon: "/icons/percentage.svg", maxLength: 3 },
      },
      documents: [
        { label: "Progress Report / Inspection Certificate", key: "progressReport", max: 1 },
        { label: "Site Photos / Videos", key: "sitePhotos", max: 5 },
      ],
    },
    "Completion/Handover": {
      label: "Completion/Handover",
      fields: {
        completionDate: { label: "Completion Date", type: "date", required: true, icon: "/icons/calendar.svg" },
        contractorName: { label: "Contractor Name", type: "text", required: true, icon: "/icons/user.svg", maxLength: 20 },
        finalCostReport: { label: "Final Cost Report", type: "number", required: true, icon: "/icons/dollar.svg", maxLength: 9 },
      },
      documents: [
        { label: "Occupancy Certificate", key: "occupancyCertificate", max: 1 },
        { label: "Final Inspection Report", key: "finalInspectionReport", max: 1 },
        { label: "Warranty Documents", key: "warrantyDocuments", max: 1 },
      ],
    },
  };

  // -----------------------------------------------------------------------
  //  Form definition
  // -----------------------------------------------------------------------
  const form = useForm({
    initialValues: {
      milestones: Object.keys(milestoneTemplates).map((key) => ({
        milestoneType: key,
        milestoneName: milestoneTemplates[key].label,
        status: "Pending",
        progressPercentage: 0,
        fields: {},
        documents: [],
      })),
    },
    validate: {
      // Full validation only for final "Next" (not draft)
      milestones: (milestones) => {
        const errors = milestones.map((milestone) => {
          const tmpl = milestoneTemplates[milestone.milestoneType];
          const fieldErr = {};
          Object.entries(tmpl.fields).forEach(([k, f]) => {
            if (f.required && (!milestone.fields[k] || milestone.fields[k] === "")) {
              fieldErr[k] = `${f.label} is required`;
            }
            
            // Progress percentage validation
            if (k === "progressPercentage") {
              if (f.required && (milestone.fields[k] == null || milestone.fields[k] === "")) {
                fieldErr[k] = "Progress percentage required.";
              } else if (milestone.fields[k] != null) {
                const v = Number(milestone.fields[k]);
                if (v < 0 || v > 100) {
                  fieldErr[k] = "Must be 0-100";
                } else {
                  // Stage-based progress range validation
                  const stageName = milestone.fields.stageName;
                  if (stageName) {
                    const stageRanges = {
                      "Planning": [0, 20],
                      "Designing": [10, 30],
                      "Pre-Construction": [20, 40],
                      "Under Construction": [30, 60],
                      "Structural Work": [50, 70],
                      "Finishing Stage": [60, 80],
                      "Near Completion": [70, 90],
                      "Completed": [90, 100],
                      "Ready for Handover": [95, 100],
                      "Delivered / Occupied": [100, 100],
                    };
                    const range = stageRanges[stageName];
                    if (range && (v < range[0] || v > range[1])) {
                      fieldErr[k] = `Progress must be between ${range[0]}% and ${range[1]}% for ${stageName}`;
                    }
                  }
                }
              }
            }
          });

          // Validate completion date is after start date
          const startDate = milestone.fields.startDate;
          const completionDate = milestone.fields.completionDate;
          if (startDate && completionDate) {
            const start = startDate instanceof Date ? startDate : new Date(startDate);
            const completion = completionDate instanceof Date ? completionDate : new Date(completionDate);
            if (completion < start || completion.getTime() === start.getTime()) {
              fieldErr.completionDate = "The completion date cannot be earlier than the start date.";
            }
          }

          const docErr = {};
          tmpl.documents.forEach((d) => {
            const uploaded = milestone.documents.filter((doc) => doc.label === d.label);
            if (uploaded.length === 0) docErr[d.key] = `${d.label} is required`;
          });

          return Object.keys(fieldErr).length || Object.keys(docErr).length
            ? { fields: fieldErr, documents: docErr }
            : null;
        });
        return errors.some((e) => e) ? errors : null;
      },
    },
  });

  // -----------------------------------------------------------------------
  //  Load existing timeline
  // -----------------------------------------------------------------------
  useEffect(() => {
    if (existingTimeline?.length) {
      // Group milestones by milestoneType and displayOrder, then merge them
      const groupedMilestones = {};
      
      existingTimeline.forEach((milestone) => {
        const key = milestone.milestoneType;
        const displayOrder = milestone.displayOrder ?? 0;
        
        if (!groupedMilestones[key]) {
          groupedMilestones[key] = {};
        }
        
        if (!groupedMilestones[key][displayOrder]) {
          groupedMilestones[key][displayOrder] = [];
        }
        
        groupedMilestones[key][displayOrder].push(milestone);
      });
      
      // Merge milestones with same type and displayOrder
      const mergedMilestones = {};
      Object.keys(groupedMilestones).forEach((key) => {
        const displayOrders = Object.keys(groupedMilestones[key]).map(Number).sort((a, b) => a - b);
        // Use the highest displayOrder (most recent) for each milestone type
        const latestDisplayOrder = displayOrders[displayOrders.length - 1];
        const milestonesToMerge = groupedMilestones[key][latestDisplayOrder];
        
        // Merge all documents (avoid duplicates by URL)
        const allDocuments = [];
        const seenUrls = new Set();
        milestonesToMerge.forEach((m) => {
          if (Array.isArray(m.documents)) {
            m.documents.forEach((doc) => {
              const url = doc.url || doc.fileUrl || doc.documentUrl || '';
              if (url && !seenUrls.has(url)) {
                seenUrls.add(url);
                allDocuments.push({
                  label: doc.label || doc.documentName || '',
                  url: url
                });
              }
            });
          }
        });
        
        // Merge all fields (prefer non-empty values, then most recent)
        // Process in reverse order so most recent (last) values take precedence
        const mergedFields = {};
        [...milestonesToMerge].reverse().forEach((m) => {
          if (m.fields && typeof m.fields === 'object') {
            Object.keys(m.fields).forEach((fieldKey) => {
              const value = m.fields[fieldKey];
              // Only set if not already set, or if current value is empty/null and new value is not
              if (!(fieldKey in mergedFields)) {
                mergedFields[fieldKey] = value;
              } else if ((mergedFields[fieldKey] === null || mergedFields[fieldKey] === undefined || mergedFields[fieldKey] === '') 
                         && value !== null && value !== undefined && value !== '') {
                mergedFields[fieldKey] = value;
              } else if (value !== null && value !== undefined && value !== '') {
                // Prefer non-empty values
                mergedFields[fieldKey] = value;
              }
            });
          }
        });
        
        // Use the milestone with the most complete data (most documents, or latest)
        const bestMilestone = milestonesToMerge.reduce((best, current) => {
          const bestDocCount = Array.isArray(best.documents) ? best.documents.length : 0;
          const currentDocCount = Array.isArray(current.documents) ? current.documents.length : 0;
          return currentDocCount > bestDocCount ? current : best;
        });
        
        mergedMilestones[key] = {
          id: bestMilestone.id,
          milestoneType: bestMilestone.milestoneType,
          milestoneName: bestMilestone.milestoneName,
          status: bestMilestone.status || "Pending",
          progressPercentage: bestMilestone.progressPercentage ?? 0,
          fields: mergedFields,
          documents: allDocuments.filter(doc => doc.url && doc.label),
          displayOrder: latestDisplayOrder,
          };
      });
      
      // Map to template order
      const mapped = Object.keys(milestoneTemplates).map((key) => {
        const merged = mergedMilestones[key];
        if (merged) {
          return merged;
        }
        return {
          milestoneType: key,
          milestoneName: milestoneTemplates[key].label,
          status: "Pending",
          progressPercentage: 0,
          fields: {},
          documents: [],
          displayOrder: 0,
        };
      });
      
      // Only update if this is the first load, or merge intelligently to preserve user input
      if (!initialValuesRef.current) {
        // First load - set all values
        form.setValues({ milestones: mapped });
        initialValuesRef.current = { milestones: mapped };
      } else {
        // Subsequent loads - merge with current form values to preserve user input
        const currentMilestones = form.values.milestones;
        let hasChanges = false;
        
        mapped.forEach((newMilestone, idx) => {
          const currentMilestone = currentMilestones[idx];
          if (currentMilestone) {
            // Merge documents - ALWAYS preserve user's local documents, only add new ones from backend
            const currentDocs = currentMilestone.documents || [];
            const backendDocs = newMilestone.documents || [];
            
            // If user has documents locally, preserve them and only add new ones from backend
            if (currentDocs.length > 0) {
              // Create a set of URLs from current documents to check for duplicates
              const currentUrls = new Set(currentDocs.map(d => {
                const url = d.url || d.fileUrl || d.documentUrl;
                return url ? url.toLowerCase() : null;
              }).filter(Boolean));
              
              // Add any new documents from backend that aren't already in current
              const newDocsFromBackend = backendDocs.filter(doc => {
                const url = doc.url || doc.fileUrl || doc.documentUrl;
                return url && !currentUrls.has(url.toLowerCase());
              });
              
              // Only update if there are new documents from backend to add
              if (newDocsFromBackend.length > 0) {
                const mergedDocs = [...currentDocs, ...newDocsFromBackend];
                form.setFieldValue(`milestones.${idx}.documents`, mergedDocs);
                hasChanges = true;
              }
              // If no new docs from backend, keep current docs (don't overwrite!)
            } else if (backendDocs.length > 0) {
              // Only if user has no local documents, use backend documents
              form.setFieldValue(`milestones.${idx}.documents`, backendDocs);
              hasChanges = true;
            }
            
            // Merge fields - preserve user input, only fill in missing/empty fields from backend
            const currentFields = currentMilestone.fields || {};
            const backendFields = newMilestone.fields || {};
            let fieldsUpdated = false;
            const mergedFields = { ...currentFields };
            
            Object.keys(backendFields).forEach(fieldKey => {
              const backendValue = backendFields[fieldKey];
              const currentValue = mergedFields[fieldKey];
              
              // Only update if current field is missing, null, undefined, or empty string
              // AND backend has a non-empty value
              if ((currentValue === null || currentValue === undefined || currentValue === '') &&
                  backendValue !== null && backendValue !== undefined && backendValue !== '') {
                mergedFields[fieldKey] = backendValue;
                fieldsUpdated = true;
            }
            });
            
            if (fieldsUpdated) {
              form.setFieldValue(`milestones.${idx}.fields`, mergedFields);
              hasChanges = true;
            }
            
            // Update ID if it changed (shouldn't happen, but just in case)
            if (newMilestone.id && currentMilestone.id !== newMilestone.id) {
              form.setFieldValue(`milestones.${idx}.id`, newMilestone.id);
              hasChanges = true;
            }
          }
        });
        
        if (hasChanges) {
          // Update initialValuesRef to reflect merged state
          const updatedMilestones = form.values.milestones.map((m, idx) => {
            const newM = mapped[idx];
            return newM ? { ...m, id: newM.id } : m;
          });
          initialValuesRef.current = { milestones: updatedMilestones };
        }
      }
    }
  }, [existingTimeline]);


  // -----------------------------------------------------------------------
  //  Helpers – change detection
  // -----------------------------------------------------------------------
  const hasChanges = () => {
    if (!initialValuesRef.current) return false;
    return JSON.stringify(form.values) !== JSON.stringify(initialValuesRef.current);
  };

  const hasMilestoneChanged = (idx) => {
    if (!initialValuesRef.current) return true;
    
    const current = form.values.milestones[idx];
    const initial = initialValuesRef.current.milestones[idx];
    
    if (!current || !initial) return true;
    
    // Compare documents by URL (more reliable than full object comparison)
    const currentDocs = (current.documents || []).map(d => ({
      label: d.label,
      url: d.url || d.fileUrl || d.documentUrl
    })).sort((a, b) => (a.url || '').localeCompare(b.url || ''));
    
    const initialDocs = (initial.documents || []).map(d => ({
      label: d.label,
      url: d.url || d.fileUrl || d.documentUrl
    })).sort((a, b) => (a.url || '').localeCompare(b.url || ''));
    
    const docsChanged = JSON.stringify(currentDocs) !== JSON.stringify(initialDocs);
    
    // Compare fields
    const fieldsChanged = JSON.stringify(current.fields || {}) !== JSON.stringify(initial.fields || {});
    
    // Compare other properties
    const otherChanged = 
      current.status !== initial.status ||
      current.progressPercentage !== initial.progressPercentage ||
      current.milestoneType !== initial.milestoneType;
    
    return docsChanged || fieldsChanged || otherChanged;
  };

  const getChangedMilestones = () =>
    form.values.milestones
      .map((m, i) => ({ m, i }))
      .filter(({ i }) => hasMilestoneChanged(i))
      .map(({ m }) => m);

  // -----------------------------------------------------------------------
  //  Field change handler
  // -----------------------------------------------------------------------
  const handleFieldChange = (milestoneIdx, fieldKey, value) => {
    form.setFieldValue(`milestones.${milestoneIdx}.fields.${fieldKey}`, value);
    form.clearFieldError(`milestones.${milestoneIdx}.fields.${fieldKey}`);
    
    // If progress percentage changes and is < 100%, clear "Completed" or "Ready for Handover" selection
    if (fieldKey === "progressPercentage") {
      const progressNum = value != null ? Number(value) : null;
      const currentStage = form.values.milestones[milestoneIdx].fields.stageName;
      if (progressNum != null && progressNum < 100 && 
          (currentStage === "Completed" || currentStage === "Ready for Handover")) {
        form.setFieldValue(`milestones.${milestoneIdx}.fields.stageName`, null);
        form.clearFieldError(`milestones.${milestoneIdx}.fields.stageName`);
      }
    }
    
    // If stageName changes, validate progress is within valid range for that stage
    if (fieldKey === "stageName" && value) {
      const progressNum = form.values.milestones[milestoneIdx].fields.progressPercentage;
      const progress = progressNum != null ? Number(progressNum) : null;
      
      // Check if "Completed" or "Ready for Handover" requires 100% progress
      if ((value === "Completed" || value === "Ready for Handover") && (progress == null || progress < 100)) {
        form.setFieldError(`milestones.${milestoneIdx}.fields.stageName`, 
          "Progress must be 100% to select this stage");
        form.setFieldValue(`milestones.${milestoneIdx}.fields.${fieldKey}`, null);
        return;
      }
      
      // Validate progress is within range for the selected stage
      const stageRanges = {
        "Planning": [0, 20],
        "Designing": [10, 30],
        "Pre-Construction": [20, 40],
        "Under Construction": [30, 60],
        "Structural Work": [50, 70],
        "Finishing Stage": [60, 80],
        "Near Completion": [70, 90],
        "Completed": [90, 100],
        "Ready for Handover": [95, 100],
        "Delivered / Occupied": [100, 100],
      };
      const range = stageRanges[value];
      if (range && progress != null) {
        if (progress < range[0] || progress > range[1]) {
          form.setFieldError(`milestones.${milestoneIdx}.fields.progressPercentage`, 
            `Progress must be between ${range[0]}% and ${range[1]}% for ${value}`);
        } else {
          form.clearFieldError(`milestones.${milestoneIdx}.fields.progressPercentage`);
        }
      }
    }
  };

  // -----------------------------------------------------------------------
  //  Document upload (single loader, UI = DocumentsStep)
  // -----------------------------------------------------------------------
  const handleFileUpload = async (milestoneIdx, docKey, docLabel, files, max) => {
    if (!files || files.length === 0) {
      notifications.show({
        title: "No files selected",
        message: "Please select at least one file to upload.",
        color: "red",
      });
      return;
    }

    const uploadId = `${milestoneIdx}-${docKey}`;
    setUploading((p) => ({ ...p, [uploadId]: true }));

    try {
      const dateTime = Date.now();
      const folder = `timeline/${milestoneTemplates[
        form.values.milestones[milestoneIdx].milestoneType
      ].label
        .toLowerCase()
        .replace(/\s+/g, "_")}`;

      let uploaded = [];

      // Upload files to AWS
      if (max === 1) {
        if (!files[0]) {
          throw new Error("No file provided");
        }
        const url = await uploadFilesToAWS(files[0], dateTime, "documents", folder);
        if (!url) {
          throw new Error("Failed to upload file to AWS");
        }
        uploaded = [{ label: docLabel, url }];
      } else {
        const res = await uploadMultipleFilesToAWS(files, "documents", folder, "", null);
        if (!res || !res.success || res.success.length === 0) {
          throw new Error("Failed to upload files to AWS");
        }
        uploaded = res.success.map((f) => ({ label: docLabel, url: f.url }));
      }

      if (uploaded.length === 0) {
        throw new Error("No files were uploaded successfully");
      }

      // Use functional update to get the latest form state (prevents stale data issues)
      // This ensures we always work with the most current documents array
      form.setFieldValue(`milestones.${milestoneIdx}.documents`, (currentDocs) => {
        // currentDocs is the current value from form state (always up-to-date, even from previous uploads)
        const current = currentDocs || [];
        
        // Filter documents with the same label to check limit (use trimmed comparison)
        const sameLabel = current.filter((d) => {
          const docLabelTrimmed = (d.label || '').trim();
          const expectedLabelTrimmed = (docLabel || '').trim();
          return docLabelTrimmed === expectedLabelTrimmed;
        });
      const remaining = max - sameLabel.length;

      if (remaining <= 0) {
        notifications.show({
          title: "Limit reached",
          message: `Maximum ${max} file(s) allowed for ${docLabel}`,
          color: "yellow",
        });
        setUploading((p) => ({ ...p, [uploadId]: false }));
          return current; // Return current docs without changes
      }

      const toAdd = uploaded.slice(0, remaining);
        
        // FIXED: For max: 1, replace documents with same label. For max > 1, append to existing
        let newDocs;
        if (max === 1) {
          // Replace documents with same label (remove old ones with same label, add new one)
          // IMPORTANT: Keep all documents with DIFFERENT labels (like "Ownership Certificate" when uploading "Purchase Agreement")
          newDocs = [...current.filter((d) => {
            const docLabelTrimmed = (d.label || '').trim();
            const expectedLabelTrimmed = (docLabel || '').trim();
            return docLabelTrimmed !== expectedLabelTrimmed; // Keep documents with different labels
          }), ...toAdd];
        } else {
          // Append to existing documents with same label (keep all existing, add new ones)
          newDocs = [...current, ...toAdd];
        }

        // Update initialValuesRef to track the change (so it will be saved when user clicks Next/Save)
        // IMPORTANT: Update synchronously using the newDocs we just created
        // We need to update this after the form.setFieldValue completes, so we'll do it in the return
        // Store newDocs in a variable accessible outside the functional update
        return newDocs;
          });
          
      // After form update completes, update initialValuesRef synchronously
      // Use a small delay to ensure form state is updated
      setTimeout(() => {
        const updatedMilestone = form.values.milestones[milestoneIdx];
        if (initialValuesRef.current && updatedMilestone) {
            const updatedMilestones = [...initialValuesRef.current.milestones];
            updatedMilestones[milestoneIdx] = {
              ...updatedMilestone,
            // Documents are already updated in form, so use them from form
            documents: updatedMilestone.documents || [],
            };
            initialValuesRef.current = { milestones: updatedMilestones };
          
          // Debug: Log to verify documents are being set correctly
          console.log(`Document uploaded for ${docLabel}:`, {
            milestoneIdx,
            docLabel,
            newDocsCount: updatedMilestone.documents?.length || 0,
            newDocsLabels: (updatedMilestone.documents || []).map(d => d.label),
            allDocs: (updatedMilestone.documents || []).map(d => ({ label: d.label, url: d.url?.substring(0, 50) + '...' }))
          });
        }
      }, 100);

          notifications.show({
        title: "Upload Successful",
        message: `${docLabel} uploaded successfully.`,
          color: "green",
        });
    } catch (e) {
      console.error("Upload error:", e);
      notifications.show({
        title: "Upload failed",
        message: e.message || "Failed to upload document. Please try again.",
        color: "red",
      });
    } finally {
      setUploading((p) => ({ ...p, [uploadId]: false }));
    }
  };

  const handleRemoveDocument = (milestoneIdx, url) => {
    const milestone = form.values.milestones[milestoneIdx];
    const newDocs = milestone.documents.filter((d) => {
      const docUrl = d.url || d.fileUrl || d.documentUrl;
      return docUrl !== url;
    });
    
    // Update form immediately for UI feedback (NO BACKEND SAVE YET)
    form.setFieldValue(`milestones.${milestoneIdx}.documents`, newDocs);

    // Update initialValuesRef to track the change (so it will be saved when user clicks Next/Save)
    if (initialValuesRef.current) {
      const updatedMilestones = [...initialValuesRef.current.milestones];
      updatedMilestones[milestoneIdx] = {
        ...form.values.milestones[milestoneIdx],
            documents: newDocs,
      };
      initialValuesRef.current = { milestones: updatedMilestones };
    }
  };

  const convertFieldsForSubmit = (fields) =>
    Object.fromEntries(
      Object.entries(fields).map(([k, v]) => [k, v instanceof Date ? v.toISOString() : v])
    );

  // Validate form on value changes and update error state
  useEffect(() => {
    if (hasFormErrors) {
      const { hasErrors } = form.validate();
      if (!hasErrors) {
        setHasFormErrors(false);
      }
    }
  }, [form.values]);

  // -----------------------------------------------------------------------
  //  SAVE AS DRAFT
  // -----------------------------------------------------------------------
  const handleSaveAsDraft = async () => {
    const { hasErrors } = form.validate();
    setHasFormErrors(hasErrors);
    if (hasErrors) {
      return;
    }
    const changed = getChangedMilestones();

    if (changed.length === 0) {
      notifications.show({
        title: "No changes",
        message: "No changes detected to save.",
        color: "yellow",
      });
      return;
    }

    try {
      const newOnes = changed.filter((m) => !m.id);
      const existing = changed.filter((m) => m.id);

      if (newOnes.length) {
        await createTimeline.mutateAsync({
          propertyId: propertyId,
          milestones: newOnes.map((m) => ({
            ...m,
            fields: convertFieldsForSubmit(m.fields),
            documents: m.documents || [], // Ensure documents are included
          })),
          isDraft: true,
        });
      }

      for (const m of existing) {
        await updateMilestone.mutateAsync({
          propertyId: propertyId,
          milestoneId: m.id,
          data: {
            ...m,
            fields: convertFieldsForSubmit(m.fields),
            documents: m.documents || [], // Ensure documents are included
          },
          isDraft: true,
        });
      }

      initialValuesRef.current = { ...form.values };
      notifications.show({
        title: "Saved",
        message: "Your changes have been saved successfully.",
        color: "green",
      });
    } catch (e) {
      notifications.show({
        title: "Error",
        message: "Could not save. Please try again.",
        color: "red",
      });
    }
  };

  // -----------------------------------------------------------------------
  //  SUBMIT (final Next)
  // -----------------------------------------------------------------------
  const handleSubmit = async () => {
    const { hasErrors } = form.validate();
    setHasFormErrors(hasErrors);
    if (hasErrors) {
      notifications.show({
        title: "Validation Error",
        message: "Fill all required fields and upload required documents.",
        color: "red",
      });
      return;
    }

    const changed = getChangedMilestones();
    const newOnes = changed.filter((m) => !m.id);
    const existing = changed.filter((m) => m.id);

    try {
      if (newOnes.length) {
        await createTimeline.mutateAsync({
          propertyId: propertyId,
          milestones: newOnes.map((m) => ({
            ...m,
            fields: convertFieldsForSubmit(m.fields),
            documents: m.documents || [], // Ensure documents are included
          })),
          isDraft: false,
        });
      }
      for (const m of existing) {
        await updateMilestone.mutateAsync({
          propertyId: propertyId,
          milestoneId: m.id,
          data: {
            ...m,
            fields: convertFieldsForSubmit(m.fields),
            documents: m.documents || [], // Ensure documents are included
          },
          isDraft: false,
        });
      }

      // Update initialValuesRef to reflect saved state
      initialValuesRef.current = JSON.parse(JSON.stringify(form.values));
      
      // Refetch to get latest data from backend
      try {
        await refetch();
      } catch (refetchError) {
        console.error("Error refetching after submit:", refetchError);
      }
      
      if (changed.length) {
        notifications.show({
          title: "Success",
          message: `${changed.length} milestone(s) saved.`,
          color: "green",
        });
      }
      onNext();
    } catch (e) {
      notifications.show({
        title: "Error",
        message: "Failed to save timeline.",
        color: "red",
      });
    }
  };

  // -----------------------------------------------------------------------
  //  Render field
  // -----------------------------------------------------------------------
  const renderField = (mIdx, fKey, f) => {
    const val = form.values.milestones[mIdx].fields[fKey];
    const err = form.errors.milestones?.[mIdx]?.fields?.[fKey];

    switch (f.type) {
      case "date":
        return (
          <Box>
            <Text fw={600} size="16px" mb={8}>
              {f.label}
              {f.required && <span style={{ color: "red" }}>*</span>}
            </Text>
            <DateInput
              radius="999px"
              placeholder={f.placeholder ?? f.label}
              value={val ? new Date(val) : null}
              leftSection={<img src="/icons/calendar-icon.svg" alt="" className="w-5 h-5 " />}
              onChange={(v) => {
                handleFieldChange(mIdx, fKey, v);
                // Re-validate date relationship when dates change
                if (fKey === "startDate" || fKey === "completionDate") {
                  const startDate = fKey === "startDate" ? v : form.values.milestones[mIdx].fields.startDate;
                  const completionDate = fKey === "completionDate" ? v : form.values.milestones[mIdx].fields.completionDate;
                  if (startDate && completionDate) {
                    const start = startDate instanceof Date ? startDate : new Date(startDate);
                    const completion = completionDate instanceof Date ? completionDate : new Date(completionDate);
                    if (completion < start || completion.getTime() === start.getTime()) {
                      form.setFieldError(`milestones.${mIdx}.fields.completionDate`, 
                        "The completion date cannot be earlier than the start date.");
                    } else {
                      form.clearFieldError(`milestones.${mIdx}.fields.completionDate`);
                    }
                  }
                }
              }}
              clearable
              valueFormat="DD/MM/YYYY"
              classNames={classes}
              styles={{
                label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                input: { padding: "10px 12px", paddingLeft: 36, height: 42 },
              }}
            />
            {err && <Text size="xs" c="red" mt={4}>{err}</Text>}
          </Box>
        );

      case "number":
        return (
          <Box>
            <Text fw={600} size="16px" mb={8}>
              {f.label}
              {f.required && <span style={{ color: "red" }}>*</span>}
            </Text>
            <NumberInput
              value={val ?? ""}
              placeholder={f.placeholder ?? f.label}
              leftSection={<ThemeIcon variant="transparent" size={20}><img src={f.icon} alt="" /></ThemeIcon>}
              onChange={(v) => {
                // Limit to maxLength digits if specified
                if (f.maxLength && v !== null && v !== undefined && v !== '') {
                  const numStr = String(v).replace(/[^0-9]/g, '');
                  if (numStr.length > f.maxLength) {
                    v = Number(numStr.slice(0, f.maxLength));
                  }
                }
                handleFieldChange(mIdx, fKey, v);
              }}
              min={fKey === "progressPercentage" ? 0 : undefined}
              max={
                fKey === "progressPercentage" 
                  ? 100 
                  : f.maxLength === 9 
                    ? 999999999 
                    : undefined
              }
              maxLength={f.maxLength || 9}
              thousandSeparator={fKey !== "progressPercentage" ? "," : undefined}
              classNames={classes}
              styles={{
                label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                input: { padding: "10px 12px", paddingLeft: 36, height: 42 },
              }}
            />
            {err && <Text size="xs" c="red" mt={4}>{err}</Text>}
          </Box>
        );

      case "select":
        // For stageName field, disable "Completed" and "Ready for Handover" if progress < 100%
        const progressValue = fKey === "stageName" 
          ? form.values.milestones[mIdx].fields.progressPercentage 
          : null;
        const progressNum = progressValue != null ? Number(progressValue) : null;
        const shouldDisableCompleted = fKey === "stageName" && progressNum != null && progressNum < 100;
        
        const selectOptions = f.options ? f.options.map(option => {
          if (fKey === "stageName" && shouldDisableCompleted) {
            if (option === "Completed" || option === "Ready for Handover") {
              return { value: option, label: option, disabled: true };
            }
          }
          return option;
        }) : [];
        
        return (
          <Box>
            <Text fw={600} size="16px" mb={8}>
              {f.label}
              {f.required && <span style={{ color: "red" }}>*</span>}
            </Text>
            <Select
            rightSection={<IoChevronDown size={16} className="text-gray-400" />}    
              value={val ?? null}
              placeholder={f.placeholder ?? `Select ${f.label}`}
              data={selectOptions}
              leftSection={<ThemeIcon variant="transparent" size={20}><img src={f.icon} alt="" /></ThemeIcon>}
              onChange={(v) => handleFieldChange(mIdx, fKey, v)}
              classNames={classes}
              radius="xl"
              searchable
              {...getDropdownProps(`timeline-${mIdx}-${fKey}`)}
              styles={{
                label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                input: { padding: "10px 12px", paddingLeft: 36, height: 42 },
              }}
            />
            {/* {err && <Text size="xs" c="red" mt={4}>{err}</Text>}
            {fKey === "stageName" && shouldDisableCompleted && (
              <Text size="xs" c="orange" mt={4}>
                Progress must be 100% to select "Completed" or "Ready for Handover"
              </Text>
            )} */}
          </Box>
        );

      default:
        return (
          <Box>
            <Text fw={600} size="16px" mb={8}>
              {f.label}
              {f.required && <span style={{ color: "red" }}>*</span>}
            </Text>
            <Input
              placeholder={f.placeholder ?? f.label}
              value={val ?? ""}
              maxLength={f.maxLength || 255}
              leftSection={<ThemeIcon variant="transparent" size={20}><img src={f.icon} alt="" /></ThemeIcon>}
              onChange={(e) => handleFieldChange(mIdx, fKey, e.currentTarget.value)}
              classNames={classes}
              radius="xl"
              styles={{
                label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                input: { padding: "10px 12px", paddingLeft: 36, height: 42 },
              }}
            />
            {err && <Text size="xs" c="red" mt={4}>{err}</Text>}
          </Box>
        );
    }
  };

  // -----------------------------------------------------------------------
  //  Render document upload (identical to DocumentsStep)
  // -----------------------------------------------------------------------
  const renderDocumentUpload = (mIdx, doc) => {
    const milestone = form.values.milestones[mIdx];
    // Filter documents by label - handle both exact match and trimmed match
    const uploaded = (milestone.documents || []).filter((d) => {
      const docLabel = (d.label || '').trim();
      const expectedLabel = (doc.label || '').trim();
      return docLabel === expectedLabel;
    });
    const uploadKey = `${mIdx}-${doc.key}`;
    const isUploading = !!uploading[uploadKey];
    const err = form.errors.milestones?.[mIdx]?.documents?.[doc.key];

    // ----- Empty state (dropzone) -----
    if (uploaded.length === 0) {
      return (
        <Box key={doc.key} style={{ minHeight: '140px' }}>
          <Text fw={500} mb={6}>
            {doc.label} <span style={{ color: "red" }}>*</span>
          </Text>

          <Dropzone
            onDrop={(files) => handleFileUpload(mIdx, doc.key, doc.label, files, doc.max)}
            multiple={doc.max > 1}
            maxFiles={doc.max}
            className="border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 transition"
            style={{ minHeight: '120px' }}
          >
            <div className="w-full flex items-center justify-center text-center py-6" style={{ minHeight: '120px' }}>
              {isUploading ? (
                <div className="flex flex-col items-center">
                  <Loader size="md" color="#10D1FC" />
                  <p className="mt-2 text-gray-500">Uploading...</p>
                </div>
              ) : (
                <div>
                  <div className="mx-auto flex items-center justify-center">
                    <div className="w-14 h-14 mx-auto mb-3">
                      <img src="/icons/upload-icon-gray.svg" alt="upload" className="w-full h-full object-contain" />
                    </div>
                  </div>
                  <p className="text-md font-medium text-slate-800">
                    Drop files here or <br />
                    <span className="text-[#10D1FC] underline cursor-pointer">browse</span>
                  </p>
                </div>
              )}
            </div>
          </Dropzone>

          {err && <Text size="xs" c="red" mt={4}>{err}</Text>}
        </Box>
      );
    }

    // ----- Files already uploaded -----
    const atLimit = uploaded.length >= doc.max;

    return (
      <Box key={doc.key} style={{ minHeight: '140px' }}>
        <Text fw={500} mb={6}>
          {doc.label} <span style={{ color: "red" }}>*</span>
        </Text>

        <div className="border border-dashed border-gray-300 p-4" style={{ minHeight: '120px' }}>
          <Flex wrap="wrap" gap="lg">
            {uploaded.map((file, i) => (
              <Tooltip key={i} label={file.url.split("/").pop()}>
                <div className="border border-transparent overflow-hidden rounded-lg size-22 flex items-center justify-center text-gray-400 relative">
                  <img src="/icons/file.svg" alt="" className="size-full bg-primary/10 p-4" />
                  <IconX
                    onClick={() => handleRemoveDocument(mIdx, file.url)}
                    className="absolute top-1 right-1 text-red-500 cursor-pointer size-4 hover:size-5 transition-all"
                  />
                </div>
              </Tooltip>
            ))}

            {/* + button (only if not at max) */}
            {!atLimit && (
              <Box
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.multiple = doc.max > 1;
                  input.onchange = async (e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (files.length) await handleFileUpload(mIdx, doc.key, doc.label, files, doc.max);
                  };
                  input.click();
                }}
                className="border border-gray-300 rounded-lg size-22 flex items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-100"
              >
                {isUploading ? <Loader size="sm" /> : <IconPlus />}
              </Box>
            )}
          </Flex>
        </div>

        {err && <Text size="xs" c="red" mt={4}>{err}</Text>}
      </Box>
    );
  };

  // -----------------------------------------------------------------------
  //  Loading UI
  // -----------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4" />
          <div className="text-lg text-gray-600">Loading Timeline...</div>
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------------------
  //  Main render
  // -----------------------------------------------------------------------
  return (
    <Box pt="lg">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Project Timeline</h2>
        <p className="text-[16px] text-[#6B7280] font-normal leading-[24px]">
          Project details and milestone planning
        </p>
      </div>

      <Paper withBorder p="lg">
        {form.values.milestones.map((milestone, mIdx) => {
          const tmpl = milestoneTemplates[milestone.milestoneType];
          return (
            <Flex gap="md" mb="lg" key={mIdx}>
              {/* Timeline line (desktop) */}
              <div className="md:flex flex-col gap-2 items-center hidden">
                <div className="size-4 border-2 border-[#10D1FC] bg-white rounded-full shrink-0" />
                {mIdx < form.values.milestones.length - 1 && (
                  <div className="border-l-2 border-[#10D1FC] h-full rounded-full" />
                )}
              </div>

              <Box w="100%">
                <Paper withBorder p="md" radius="md">
                  <BasicHeading>
                    <span className="font-bold">{tmpl.label}</span>
                  </BasicHeading>

                  {/* Fields */}
                  <Grid gutter="md" mt="md">
                    {Object.entries(tmpl.fields).map(([fKey, f]) => (
                      <Grid.Col
                        span={{ base: 12, md: 12 / Object.keys(tmpl.fields).length }}
                        key={fKey}
                      >
                        {renderField(mIdx, fKey, f)}
                      </Grid.Col>
                    ))}
                  </Grid>

                  {/* Documents */}
                  {tmpl.documents.length > 0 && (
                    <Grid gutter="md" mt="md">
                      {tmpl.documents.map((doc) => (
                        <Grid.Col
                          span={{ base: 12, md: 12 / tmpl.documents.length }}
                          key={doc.key}
                        >
                          {renderDocumentUpload(mIdx, doc)}
                        </Grid.Col>
                      ))}
                    </Grid>
                  )}
                </Paper>
              </Box>
            </Flex>
          );
        })}
        {/* <Button className="mr-2" style={{ border: "1px solid rgb(195, 194, 194)", background: "rgb(230, 230, 230)", color: "#4B5563",fontSize: "14px" ,fontWeight:"800"    }} leftSection={<IconPlus size={16} />}>Add Milestone</Button>
        <Button className="mr-2" style={{ border: "1px solid #10D1FC", background: "#10D1FC", color: "#fff",fontSize: "14px" ,fontWeight:"800"}}>Save</Button> */}
      </Paper>

      {/* Action Buttons */}
      <div className="flex items-center justify-between mt-8">
        <Button
          leftSection={<IconArrowLeft size={16} />}
          onClick={onBack}
          disabled={
            createTimeline.isPending ||
            updateMilestone.isPending ||
            Object.values(uploading).some((v) => v)
          }
          styles={{ root: { border: "1px solid #CBD5E1", background: "white", color: "#475569" } }}
          className={classesBtn.buttonBackDraft}
        >
          Back
        </Button>

        {/* Error message in center */}
        {hasFormErrors && (
          <div className="flex-1 flex justify-center">
            <span className="text-red-500 text-sm font-medium">
              Please fill all the fields with valid input
            </span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <Button
            leftSection={<IconDeviceFloppy size={16} />}
            onClick={handleSaveAsDraft}
            disabled={
              createTimeline.isPending ||
              updateMilestone.isPending ||
              Object.values(uploading).some((v) => v)
            }
            styles={{ root: { border: "1px solid #CBD5E1", background: "white", color: "#475569" } }}
            className={classesBtn.buttonBackDraft}
          >
            Save
          </Button>

          <Button
            rightSection={<IconArrowRight size={16} />}
            onClick={handleSubmit}
            disabled={
              createTimeline.isPending ||
              updateMilestone.isPending ||
              Object.values(uploading).some((v) => v)
            }
            styles={{ root: { border: "1px solid #10D1FC", background: "#10D1FC", color: "#fff" } }}
            className={classesBtn.buttonNext}
          >
            Next
          </Button>
        </div>
      </div>
    </Box>
  );
};

export default TimelineStep;