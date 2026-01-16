import React, { useState, useEffect, useRef } from "react";
import {
  Button,
  Flex,
  Paper,
  Text,
  SimpleGrid,
  Box,
  Tooltip,
  Loader,
  Modal,
} from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import {
  IconArrowLeft,
  IconArrowRight,
  IconDeviceFloppy,
} from "@tabler/icons-react";
import { PlusIcon, X } from "lucide-react";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetPropertyDocuments,
  useCreatePropertyDocuments,
  useUpdatePropertyDocument,
  useDeletePropertyDocument,
} from "../../hooks/useProperties";
import { uploadFilesToAWS } from "../../utils/awsHelper";
import "@mantine/dropzone/styles.css";
import classesBtn from '../../styles/Button.module.css';
import { useNavigate } from "react-router-dom";
import { useAuth } from '../../providers/AuthProvider';
import { useListingsStore } from '../../stores/useListingsStore';

const MAX_ADDITIONAL = 5;

const UploadBox = ({
  files,
  onDrop,
  max = Infinity,
  isMultiple,
  documentName,
  isUploading,
}) => {
  const hasFiles = Array.isArray(files) ? files.length > 0 : !!files;

  if (!hasFiles) {
    return (
      <Dropzone
        onDrop={async (dropped) => {
          if (Array.isArray(files)) {
            const uploadPromises = dropped.map((file) =>
              uploadFilesToAWS(
                file,
                new Date().getTime(),
                "documents",
                documentName.toLowerCase().replace(/\s+/g, "_")
              )
            );
            onDrop(uploadPromises, dropped);
          } else if (dropped[0]) {
            const uploadPromise = uploadFilesToAWS(
              dropped[0],
              new Date().getTime(),
              "documents",
              documentName.toLowerCase().replace(/\s+/g, "_")
            );
            onDrop([uploadPromise], [dropped[0]]);
          }
        }}
        onReject={(rejected) => {
          notifications.show({
            title: "Invalid Files",
            message: rejected
              .map((f) => `${f.file.name}: ${f.errors[0].message}`)
              .join("\n"),
            color: "red",
          });
        }}
        multiple={isMultiple}
        maxSize={20 * 1024 * 1024}
        accept={{
          "application/pdf": [".pdf"],
          "image/jpeg": [".jpg", ".jpeg"],
          "image/png": [".png"],
        }}
        className="w-full flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 transition"
      >
        <div className="w-full flex items-center justify-center text-center py-6">
          {isUploading ? (
            <div className="flex flex-col items-center">
              <Loader size="md" color="#10D1FC" />
              <p className="mt-2 text-gray-500">Uploading...</p>
            </div>
          ) : (
            <div>
              <div className="mx-auto flex items-center justify-center">
                <div className="w-14 h-14 mx-auto mb-3">
                  <img
                    src="/icons/upload-icon-gray.svg"
                    alt="upload icon"
                    className="w-full h-full object-contain object-center block"
                  />
                </div>
              </div>
              <p className="text-md font-medium text-slate-800">
                Drop files here or <br />
                <span className="text-[#10D1FC] underline cursor-pointer">
                  browse
                </span>
              </p>
            </div>
          )}
        </div>
      </Dropzone>
    );
  }

  if (Array.isArray(files)) {
    const atLimit = Number.isFinite(max) && files.length >= max;
    return (
      <div p="lg" className="w-full border border-dashed border-gray-300">
        <Flex wrap="wrap" gap="lg" justify="stretch">
          {files.map((file, i) => (
            <Tooltip key={i} label={file.name || file.fileUrl?.split("/").pop()}>
              <div className="border border-transparent overflow-hidden rounded-lg size-22 flex items-center justify-center text-gray-400 relative">
                {isUploading ? (
                  <div className="flex h-[200px] flex-col items-center">
                    <Loader size="md" color="#10D1FC" />
                    <p className="mt-2 text-gray-500">Uploading...</p>
                  </div>
                ) : (
                  <>
                    <img
                      src="/icons/file.svg"
                      alt=""
                      className="size-full bg-primary/10 p-4"
                    />
                    <X
                      onClick={() => onDrop(null, null, i)}
                      className="absolute text-red-500 top-1 right-1 cursor-pointer size-4"
                    />
                  </>
                )}
              </div>
            </Tooltip>
          ))}
          {!atLimit && (
            <Box
              onClick={() => {
                const input = document.createElement("input");
                input.type = "file";
                input.onchange = async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const uploadPromise = uploadFilesToAWS(
                      file,
                      new Date().getTime(),
                      "documents",
                      documentName.toLowerCase().replace(/\s+/g, "_")
                    );
                    onDrop([uploadPromise], [file]);
                  }
                };
                input.click();
              }}
              className="border border-gray-300 rounded-lg size-22 flex items-center justify-center text-gray-400 relative cursor-pointer hover:bg-gray-100"
            >
              {isUploading ? <Loader size="sm" /> : <PlusIcon />}
            </Box>
          )}
        </Flex>
      </div>
    );
  }

  return (
    <div className="rounded-lg px-4 h-[200px] flex flex-col justify-center gap-4 items-center bg-gray-50 ">
      {isUploading ? (
        <div className="flex h-[200px] flex-col items-center">
          <Loader size="md" color="#10D1FC" />
          <p className="mt-2 text-gray-500">Uploading...</p>
        </div>
      ) : (
        <>
          <img
            src="/icons/file.svg"
            alt=""
            className="size-18 bg-primary/10 p-4 rounded-2xl"
          />
          <div className="flex items-center justify-between p-2 rounded-lg w-full border-2 border-primary">
            <p className="text-sm font-medium text-gray-500 truncate">
              {files.name || files.fileUrl?.split("/").pop()}
            </p>
            <button
              onClick={() => onDrop(null)}
              className="text-red-500 hover:text-red-600 text-sm"
            >
              ✕
            </button>
          </div>
        </>
      )}
    </div>
  );
};

const DocumentsStep = ({ propertyId, onNext, onBack }) => {
  const queryClient = useQueryClient();
  const { data: existingDocuments = [], isLoading } = useGetPropertyDocuments(propertyId);
  const createDocuments = useCreatePropertyDocuments();
  const updateDocument = useUpdatePropertyDocument();
  const deleteDocument = useDeletePropertyDocument();
  const navigate = useNavigate();
  const { user } = useAuth();

  /* ================= ZUSTAND ================= */
  const {
    getDocumentsData,
    setDocuments_documents,
    resetDocumentsData,
  } = useListingsStore();
  const hasCheckedForSavedData = useRef(false);
  const hasHydrated = useRef(false);
  const isRestoringRef = useRef(false);
  const notificationShownRef = useRef(false);

  /* ================= LOCALSTORAGE KEY ================= */
  const LOCALSTORAGE_KEY = propertyId ? `property-${propertyId}-documents` : 'property-temp-documents';

  // Get dashboard path based on user role
  const getDashboardPath = () => {
    if (user?.role === 'superadmin') {
      return '/superadmin/listings-projects';
    } else if (user?.role === 'private-owner') {
      return '/private-owner/dashboard';
    } else if (user?.role === 'developer') {
      return '/developer/dashboard';
    }
    return '/agent/dashboard'; // Default to agent
  };

  // Reset hydration flag on mount to allow re-hydration when navigating back
  useEffect(() => {
    // Reset on mount to allow re-hydration
    hasHydrated.current = false;
    isRestoringRef.current = false;
    notificationShownRef.current = false;
  }, []);

  const initialDocuments = [
    { documentName: "Property Registration document", files: null },
    { documentName: "Owner Verification",  files: null },
    { documentName: "Project verification documents",  files: null },
    { documentName: "Land Ownership proof", files: null },
    { documentName: "Building Permit", files: null },
    { documentName: "Approved site plans & Blueprints", files: null },
    { documentName: "Additional Documents", files: [] },
  ];

  const form = useForm({
    initialValues: {
      documents: initialDocuments,
    },
    // validate: {
    //   documents: (value) =>
    //     value.map((doc) => {
    //       if (doc.required && (!doc.files || (Array.isArray(doc.files) && doc.files.length === 0))) {
    //         return `${doc.documentName} is required`;
    //       }
    //       return null;
    //     }),
    // },
  });

  const [documents, setDocuments] = useState(initialDocuments);
  const [uploading, setUploading] = useState({});
  const [hasFormErrors, setHasFormErrors] = useState(false);
  const [showReloadModal, setShowReloadModal] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  /* ================= CHECK FOR SAVED DATA ON PAGE LOAD ================= */
  useEffect(() => {
    if (hasCheckedForSavedData.current) return;

    // Check if Zustand store has data in localStorage
    const zustandStoreKey = "user-listings-store";
    const zustandStoreData = localStorage.getItem(zustandStoreKey);

    if (zustandStoreData) {
      try {
        const parsed = JSON.parse(zustandStoreData);
        const state = parsed.state || parsed || {};
        
        // Check if there's meaningful documents data in Zustand store
        const hasDocumentsData = 
          state.documents_documents !== null && 
          Array.isArray(state.documents_documents) && 
          state.documents_documents.length > 0;

        if (hasDocumentsData) {
          setShowReloadModal(true);
        }
      } catch (error) {
        console.error("Error parsing Zustand store data:", error);
      }
    }

    hasCheckedForSavedData.current = true;
  }, []);

  /* ================= RESTORE FROM ZUSTAND ON MOUNT/NAVIGATION ================= */
  useEffect(() => {
    // Prevent multiple restore attempts
    if (isRestoringRef.current || hasHydrated.current) return;

    // Get documents data from Zustand
    const documentsData = getDocumentsData();
    
    // Check if Zustand has documents data
    const hasData = documentsData !== null && Array.isArray(documentsData) && documentsData.length > 0;
    
    if (hasData) {
      isRestoringRef.current = true;
      
      setTimeout(() => {
        setDocuments(documentsData);
        form.setFieldValue("documents", documentsData);

        // Show notification only once
        if (!notificationShownRef.current) {
          notifications.show({
            title: 'Data Restored',
            message: 'Your documents data has been restored from saved cache.',
            color: 'blue',
            autoClose: 3000,
          });
          notificationShownRef.current = true;
        }

        hasHydrated.current = true;
        isRestoringRef.current = false;
      }, 0);
    } else {
      // If Zustand is empty, also check localStorage directly as fallback
      const zustandStoreKey = "user-listings-store";
      const zustandStoreData = localStorage.getItem(zustandStoreKey);
      
      if (zustandStoreData) {
        try {
          const parsed = JSON.parse(zustandStoreData);
          const state = parsed.state || parsed || {};
          
          const hasStateData = 
            state.documents_documents !== null && 
            Array.isArray(state.documents_documents) && 
            state.documents_documents.length > 0;
          
          if (hasStateData) {
            isRestoringRef.current = true;
            
            setTimeout(() => {
              setDocuments(state.documents_documents);
              form.setFieldValue("documents", state.documents_documents);

              // Sync back to Zustand store
              setDocuments_documents(state.documents_documents);

              // Show notification only once
              if (!notificationShownRef.current) {
                notifications.show({
                  title: 'Data Restored',
                  message: 'Your documents data has been restored from saved cache.',
                  color: 'blue',
                  autoClose: 3000,
                });
                notificationShownRef.current = true;
              }

              hasHydrated.current = true;
              isRestoringRef.current = false;
            }, 0);
          }
        } catch (error) {
          console.error("Error parsing Zustand store data for restore:", error);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps to run only once on mount

  /* ================= HYDRATE FROM EXISTING DOCUMENTS ================= */
  useEffect(() => {
    // Priority: 1. Existing documents from API, 2. Zustand (already handled above), 3. LocalStorage
    if (hasHydrated.current || isRestoringRef.current) return;

    if (existingDocuments.length > 0) {
      const mappedDocs = initialDocuments.map((initDoc) => {
        const matching = existingDocuments.filter(
          (ed) => ed.documentName === initDoc.documentName
        );
        if (initDoc.documentName === "Additional Documents") {
          return {
            ...initDoc,
            files: matching.map((m) => ({
              fileUrl: m.fileUrl,
              name: m.fileUrl.split("/").pop(),
              id: m.id,
            })),
          };
        } else {
          const single = matching[0];
          return {
            ...initDoc,
            files: single
              ? {
                fileUrl: single.fileUrl,
                name: single.fileUrl.split("/").pop(),
                id: single.id,
              }
              : null,
          };
        }
      });

      isRestoringRef.current = true;
      
      setTimeout(() => {
        setDocuments(mappedDocs);
        form.setFieldValue("documents", mappedDocs);
        
        // Sync to Zustand
        setDocuments_documents(mappedDocs);
        
        hasHydrated.current = true;
        isRestoringRef.current = false;
      }, 0);
    } else {
      // Check localStorage as fallback
      const savedData = localStorage.getItem(LOCALSTORAGE_KEY);
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          if (parsed.values && Array.isArray(parsed.values)) {
            isRestoringRef.current = true;
            
            setTimeout(() => {
              setDocuments(parsed.values);
              form.setFieldValue("documents", parsed.values);
              
              // Sync to Zustand
              setDocuments_documents(parsed.values);
              
              hasHydrated.current = true;
              isRestoringRef.current = false;
            }, 0);
          }
        } catch (error) {
          console.error("Error parsing localStorage data:", error);
          hasHydrated.current = true;
        }
      } else {
        hasHydrated.current = true;
      }
    }
  }, [existingDocuments, setDocuments_documents]);

  /* ================= SYNC FORM → ZUSTAND + LOCALSTORAGE ================= */
  useEffect(() => {
    // Only sync if form has been hydrated to prevent overwriting Zustand data on initial load
    // Also skip if we're currently restoring data
    if (!hasHydrated.current || isRestoringRef.current) return;

    // Only sync if there's actual data to prevent overwriting with empty values
    const hasFormData = documents && Array.isArray(documents) && documents.length > 0;
    
    if (!hasFormData) return;

    // Sync to Zustand store
    setDocuments_documents(documents);

    // Save to localStorage as backup
    localStorage.setItem(
      LOCALSTORAGE_KEY,
      JSON.stringify({ values: documents })
    );

    // Track unsaved changes
    setHasUnsavedChanges(true);
  }, [documents, setDocuments_documents]);

  // Validate form on value changes and update error state
  useEffect(() => {
    if (hasFormErrors) {
      const validation = form.validate();
      const hasErrors = validation.errors?.documents?.some(Boolean);
      if (!hasErrors) {
        setHasFormErrors(false);
      }
    }
  }, [documents]);

  const handleFileDrop = async (idx, uploadPromises, droppedFiles, removeIndex = null) => {
    setUploading((prev) => ({ ...prev, [idx]: true }));
    try {
      // Removing a file
      if (removeIndex !== null) {
        setDocuments((prev) => {
          const updated = [...prev];
          const fileToRemove = updated[idx].files[removeIndex];
          if (fileToRemove?.id) {
            deleteDocument.mutate({ propertyId: propertyId, documentId: fileToRemove.id });
          }
          updated[idx].files = updated[idx].files.filter((_, i) => i !== removeIndex);
          form.setFieldValue("documents", updated);
          return updated;
        });
        return;
      }

      // Removing all files or replacing a single file
      if (uploadPromises === null) {
        setDocuments((prev) => {
          const updated = [...prev];
          const fileToRemove = updated[idx].files;
          if (fileToRemove?.id) {
            deleteDocument.mutate({ propertyId, documentId: fileToRemove.id });
          }
          updated[idx].files = Array.isArray(updated[idx].files) ? [] : null;
          form.setFieldValue("documents", updated);
          return updated;
        });
        return;
      }

      // Upload new files
      const uploadedUrls = await Promise.all(uploadPromises);
      const newFiles = uploadedUrls.map((url, i) => ({
        fileUrl: url,
        name: droppedFiles[i].name,
        pending: true,
      }));

      setDocuments((prev) => {
        const updated = [...prev];
        if (Array.isArray(updated[idx].files)) {
          const existing = updated[idx].files || [];
          const deduped = newFiles.filter(
            (incomingFile) =>
              !existing.some(
                (existingFile) =>
                  existingFile.name === incomingFile.name &&
                  existingFile.fileUrl === incomingFile.fileUrl
              )
          );
          const remaining = MAX_ADDITIONAL - existing.length;
          updated[idx].files = [...existing, ...deduped.slice(0, Math.max(0, remaining))];
        } else {
          const existingFile = updated[idx].files;
          if (existingFile?.id) {
            updateDocument.mutate({
              propertyId: propertyId,
              documentId: existingFile.id,
              documentData: {
                documentName: updated[idx].documentName,
                fileUrl: newFiles[0].fileUrl,
                required: updated[idx].required,
              },
            });
          }
          updated[idx].files = newFiles[0];
        }
        form.setFieldValue("documents", updated);
        return updated;
      });
    } finally {
      setUploading((prev) => ({ ...prev, [idx]: false }));
    }
  };

  const handleNext = async () => {
    const validation = form.validate();
    const hasErrors = validation.errors?.documents?.some(Boolean);
    setHasFormErrors(hasErrors);

    if (hasErrors) {
      notifications.show({
        title: "Validation Error",
        message: "Please upload all required documents",
        color: "red",
      });
      return;
    }

    const documentsToCreate = documents.flatMap((doc) =>
      Array.isArray(doc.files)
        ? doc.files
          .filter((file) => file.pending)
          .map((file) => ({
            documentName: doc.documentName,
            fileUrl: file.fileUrl,
            required: doc.required,
          }))
        : doc.files && doc.files.pending
          ? [
            {
              documentName: doc.documentName,
              fileUrl: doc.files.fileUrl,
              required: doc.required,
            },
          ]
          : []
    );

    if (documentsToCreate.length > 0) {
      await createDocuments.mutateAsync({ propertyId: propertyId, documents: documentsToCreate });
      setDocuments((prev) =>
        prev.map((doc) => ({
          ...doc,
          files: Array.isArray(doc.files)
            ? doc.files.map((file) => ({ ...file, pending: false }))
            : doc.files
              ? { ...doc.files, pending: false }
              : doc.files,
        }))
      );
    }

    onNext();
  };

  const handleKeepData = () => {
    // Do nothing, keep Zustand + localStorage
    setShowReloadModal(false);
  };

  const handleDiscardData = () => {
    // Clear Zustand documents data
    resetDocumentsData();

    // Remove component's localStorage
    localStorage.removeItem(LOCALSTORAGE_KEY);

    // Clear Zustand store's localStorage as well
    const zustandStoreKey = "user-listings-store";
    const zustandStoreData = localStorage.getItem(zustandStoreKey);
    if (zustandStoreData) {
      try {
        const parsed = JSON.parse(zustandStoreData);
        // Reset only documents fields, keep other data if any
        parsed.state = {
          ...parsed.state,
          documents_documents: null,
        };
        localStorage.setItem(zustandStoreKey, JSON.stringify(parsed));
      } catch (error) {
        console.error("Error clearing Zustand store:", error);
        // If parsing fails, just remove the entire store
        localStorage.removeItem(zustandStoreKey);
      }
    }

    // Reset form
    setDocuments(initialDocuments);
    form.setFieldValue("documents", initialDocuments);

    setShowReloadModal(false);
  };

  const handleSaveAsDraft = async () => {
    try {
      const hasExistingData = existingDocuments && existingDocuments.length > 0;
      const documentsToCreate = documents.flatMap((doc) =>
        Array.isArray(doc.files)
          ? doc.files
            .filter((file) => file.pending)
            .map((file) => ({
              documentName: doc.documentName,
              fileUrl: file.fileUrl,
              required: doc.required,
            }))
          : doc.files && doc.files.pending
            ? [
              {
                documentName: doc.documentName,
                fileUrl: doc.files.fileUrl,
                required: doc.required,
              },
            ]
            : []
      );

      const hasFormData = documentsToCreate.length > 0;

      if (!hasExistingData && !hasFormData) {
        notifications.show({
          title: 'No Changes',
          message: 'No changes detected to save.',
          color: 'yellow',
        });
        return;
      }

      if (hasFormData) {
        await createDocuments.mutateAsync({
          propertyId: propertyId,
          documents: documentsToCreate,
          isDraft: true
        });

        setDocuments((prev) =>
          prev.map((doc) => ({
            ...doc,
            files: Array.isArray(doc.files)
              ? doc.files.map((file) => ({ ...file, pending: false }))
              : doc.files
                ? { ...doc.files, pending: false }
                : doc.files,
          }))
        );

        queryClient.invalidateQueries(['documents', propertyId]);
      }

      setHasUnsavedChanges(false);

      notifications.show({
        title: 'Saved',
        message: 'Your changes have been saved successfully.',
        color: 'green',
      });
    } catch (error) {
      console.error('Error saving draft:', error);
      notifications.show({
        title: 'Save Failed',
        message: 'An error occurred while saving the draft. Please try again.',
        color: 'red',
      });
    }
  };


  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-lg text-gray-600">Loading documents...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto space-y-6">
      <div className="mt-4">
        <h1 className="text-2xl font-bold">Upload Documents</h1>
        <p className="text-gray-600">Upload all your documents here</p>
      </div>

      <Paper withBorder radius="md" p="lg">
        <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="lg">
          {documents.map((doc, idx) => (
            <Box key={idx}>
              <Text style={{ fontWeight: 500, padding: "6px 0px" }}>
                {doc.documentName}{" "}
                {doc.required ? (
                  <>*</>
                ) : (
                  <span className="font-base text-xs text-brand-green">
                    Optional
                  </span>
                )}
              </Text>
              <UploadBox
                files={doc.files}
                isMultiple={Array.isArray(doc.files)}
                max={
                  doc.documentName === "Additional Documents"
                    ? MAX_ADDITIONAL
                    : Infinity
                }
                documentName={doc.documentName}
                isUploading={uploading[idx]}
                onDrop={(uploadPromises, droppedFiles, removeIndex) =>
                  handleFileDrop(idx, uploadPromises, droppedFiles, removeIndex)
                }
              />
            </Box>
          ))}
        </SimpleGrid>
      </Paper>

      <div className="flex items-center justify-between mt-8 pt-6">
        <Button
          styles={{
            root: {
              border: "1px solid #CBD5E1",
              background: "white",
              color: "#475569",
            },
          }}
          leftSection={<IconArrowLeft size={16} />}
          onClick={onBack}
          disabled={
            createDocuments.isPending ||
            updateDocument.isPending ||
            deleteDocument.isPending ||
            Object.values(uploading).some((v) => v)
          }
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
            styles={{
              root: {
                border: "1px solid #CBD5E1",
                background: "white",
                color: "#475569",
              },
            }}
            leftSection={<IconDeviceFloppy size={16} />}
            onClick={handleSaveAsDraft}
            disabled={
              createDocuments.isPending ||
              updateDocument.isPending ||
              deleteDocument.isPending ||
              Object.values(uploading).some((v) => v)
            }
            className={classesBtn.buttonBackDraft}
          >
            Save
          </Button>
          <Button
            styles={{
              root: {
                border: "1px solid #10D1FC",
                background: "#10D1FC",
                color: "#fff",
              },
            }}
            rightSection={<IconArrowRight size={16} />}
            onClick={handleNext}
            disabled={
              createDocuments.isPending ||
              updateDocument.isPending ||
              deleteDocument.isPending ||
              Object.values(uploading).some((v) => v)
            }
            className={classesBtn.buttonNext}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Reload Modal */}
      <Modal
        opened={showReloadModal}
        onClose={() => { }}
        closeOnClickOutside={false}
        closeOnEscape={false}
        centered
        radius="lg"
        size="sm"
        withCloseButton={false}
      >
        <div className="text-center px-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Documents Changes
          </h3>

          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            You have previous documents data in the cache.
            <br />
            Do you want to continue with that?
          </p>

          <div className="flex justify-center gap-4">
            <Button
              variant="outline"
              color="gray"
              radius="xl"
              onClick={handleDiscardData}
            >
              No, Reset
            </Button>

            <Button
              color="blue"
              radius="xl"
              onClick={handleKeepData}
            >
              Yes, keep
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DocumentsStep;