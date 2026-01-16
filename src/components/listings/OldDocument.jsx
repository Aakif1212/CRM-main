// DocumentsStep.jsx
import React, { useState } from "react";
import {
  Button,
  Flex,
  Radio,
  Paper,
  Group,
  Text,
  SimpleGrid,
  TextInput,
  Select,
  rem,
  ActionIcon,
  Box,
} from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCircleCheckFilled,
  IconDeviceFloppy,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import InfoHeading from "./InfoHeading";
import { CircleCheck, X } from "lucide-react";

/* ----------------------- Radio as card ----------------------- */
function RadioCard({ value, label, selected, onChange }) {
  const checked = selected === value;

  return (
    <Paper
      role="radio"
      aria-checked={checked}
      onClick={() => onChange(value)}
      withBorder
      radius="md"
      p="md"
      tabIndex={0}
      className="select-none"
      styles={{
        root: {
          cursor: "pointer",
          transition: "border-color .15s ease, box-shadow .15s ease",
          borderColor: "var(--mantine-color-gray-3)",
        },
      }}
      style={{
        outline: "none",
        borderWidth: rem(1),
        ...(checked
          ? {
              borderColor: "var(--color-primary)",
              backgroundColor:
                "color-mix(in oklab, var(--color-primary) 5%, transparent)",
            }
          : {}),
      }}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onChange(value);
        }
      }}
    >
      <Group
        wrap="nowrap"
        align="center"
        gap="sm"
        style={{
          display: "flex",
          height: "100%",
        }}
      >
        <Radio
          checked={checked}
          style={{
            margin: "0",
          }}
          onChange={() => onChange(value)}
          value={value}
          aria-label={label}
        />
        <Text fw={600} size="sm">
          {label}
        </Text>
      </Group>
    </Paper>
  );
}

const UploadBox = ({ files, onDrop, onAddClick, isMultiple }) => {
  const hasFiles = Array.isArray(files) ? files.length > 0 : !!files;

  // --- Case 1: No files uploaded yet ---
  if (!hasFiles) {
    return (
      <Dropzone
        onDrop={(dropped) => {
          if (Array.isArray(files)) onDrop(dropped);
          else dropped[0] && onDrop(dropped[0]);
        }}
        multiple={isMultiple}
        className="w-full flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 transition"
      >
        <div className="w-full flex items-center justify-center text-center py-6">
          <div>
            <div className="mx-auto flex items-center justify-center">
              <div className="w-14 h-14 mx-auto mb-3">
                <img
                  src="/icons/upload-icon.svg"
                  alt="upload icon"
                  className="w-full h-full object-contain object-center block"
                />
              </div>
            </div>
            <p className="text-md font-medium text-slate-800">
              Drop files here or <br />
              <span className="text-sky-500 underline cursor-pointer">
                browse
              </span>
            </p>
          </div>
        </div>
      </Dropzone>
    );
  }

  // --- Case 2: Multiple file display (Additional Documents) ---
  if (Array.isArray(files)) {
    return (
      <div className="flex flex-wrap gap-3 mt-2">
        {files.map((file, i) => (
          <div
            key={i}
            className="border-2 border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between min-w-[200px] bg-gray-50"
          >
            <p className="text-sm font-medium text-gray-800 truncate">
              {file.name}
            </p>
            <button
              onClick={() => onDrop(null, i)} // remove one file
              className="text-red-500 hover:text-red-600 text-sm"
            >
              ✕
            </button>
          </div>
        ))}

        {/* + Add new file */}
        <button
          onClick={onAddClick}
          className="border-2 border-dashed border-gray-300 rounded-lg w-12 h-12 flex items-center justify-center hover:border-blue-400 transition"
        >
          <span className="text-2xl text-gray-500">+</span>
        </button>
      </div>
    );
  }

  return (
    <div className=" rounded-lg px-4 flex flex-col justify-center gap-4 items-center bg-gray-50 h-full">
      <img src="/icons/file.svg" alt="" className="size-18 bg-primary/10 p-4 rounded-2xl" />
      <div className="flex items-center justify-between p-2 rounded-lg w-full border-2 border-primary">
        <p className="text-sm font-medium text-gray-500 truncate">
          {files.name}
        </p>
        <button
          onClick={() => onDrop(null)} // remove single file
          className="text-red-500 hover:text-red-600 text-sm"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

// --- Case 2: Show uploaded files ---

function AddMoreBox({ onClick, label = "Add additional documents" }) {
  return (
    <Paper
      withBorder
      p="xl"
      onClick={onClick}
      w="100%"
      className="cursor-pointer"
      style={{
        borderStyle: "dashed",
        borderWidth: "2px",
        borderColor: "var(--mantine-color-gray-4)",
        minHeight: 220,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--mantine-color-body)",
        transition: "border-color .15s ease, box-shadow .15s ease",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.borderColor = "var(--color-primary)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.borderColor = "var(--mantine-color-gray-4)")
      }
    >
      <div className="text-center">
        <div className="mx-auto mb-3 flex items-center justify-center">
          <IconPlus size={58} className="text-brand-gray-muted" />
        </div>
        <Text fw={600} size="sm" c="dimmed">
          {label}
        </Text>
      </div>
    </Paper>
  );
}

const UploadedDocument = ({ name, size, onRemove }) => {
  const toMB = (b) => (b / (1024 * 1024)).toFixed(2);
  return (
    <div className="w-full flex items-center justify-between p-4">
      <div className="w-full flex items-center justify-between bg-primary/5 border-2 border-primary rounded-lg p-4">
        <div className="flex gap-4 items-center">
          <img
            src="/icons/file.svg"
            alt=""
            className="bg-primary/20 rounded-lg size-12 p-2"
          />
          <p className="text-sm">
            {name} <br />
            {toMB(size)} MB
          </p>
        </div>
        <div className="flex items-center gap-2">
          <IconCircleCheckFilled className="text-green-500" />
          <X
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="text-brand-gray-muted cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

/* ----------------------- Static data ----------------------- */
const OPTIONS = [
  { value: "deeds", label: "Deeds Registry Document" },
  { value: "ila", label: "Israel Land Authority (ILA / Minhal)" },
  { value: "torrens", label: "Registry Document (Torrens System)" },
  { value: "tabu", label: "Israel Land Registry (Tabu)" },
  { value: "housing", label: "Housing Companies" },
  { value: "church", label: "Church–Owned Land" },
];

const OWNER_DOC_OPTIONS = ["Teudat Zehut", "Passport", "Driver License"];

const DocumentsStep = ({ onNext, onBack }) => {
  // const [registeryDoc, setRegisteryDocs] = React.useState();
  // const [propertyFile, setPropertyFile] = React.useState(null);

  // const [ownerDocName, setOwnerDocName] = React.useState("");
  // const [ownerFile, setOwnerFile] = React.useState(null);

  // const [extraDocs, setExtraDocs] = React.useState([
  //   { documentType: "Document 1", document: null },
  // ]);

  // const addExtra = () =>
  //   setExtraDocs((prev) => [
  //     ...prev,
  //     { documentType: `Document ${prev.length + 1}`, document: null },
  //   ]);

  // const updateExtra = (idx, patch) =>
  //   setExtraDocs((prev) => {
  //     const next = [...prev];
  //     next[idx] = { ...next[idx], ...patch };
  //     return next;
  //   });

  // const removeExtra = (idx) =>
  //   setExtraDocs((prev) => prev.filter((_, i) => i !== idx));

  // const assembleDocuments = React.useCallback(() => {
  //   const docs = [];

  //   const selectedOpt = OPTIONS.find((o) => o.value === registeryDoc);
  //   if (selectedOpt && propertyFile) {
  //     docs.push({ documentType: selectedOpt.label, document: propertyFile });
  //   }

  //   if (ownerDocName && ownerFile) {
  //     docs.push({ documentType: ownerDocName, document: ownerFile });
  //   }

  //   extraDocs.forEach((it) => {
  //     if (it.documentType && it.document) {
  //       docs.push({ documentType: it.documentType, document: it.document });
  //     }
  //   });

  //   return docs;
  // }, [registeryDoc, propertyFile, ownerDocName, ownerFile, extraDocs]);

  // const handlePublish = () => {
  //   const documents = assembleDocuments();
  //   onNext ? onNext(documents) : console.log(documents);
  // };

  const initialDocuments = [
    {
      documentName: "Property Registration document",
      required: true,
      files: null,
    },
    { documentName: "Owner Verification", required: true, files: null },
    {
      documentName: "Project verification documents",
      required: true,
      files: null,
    },
    { documentName: "Land Ownership proof", required: true, files: null },
    { documentName: "Building Permit", required: false, files: null },
    {
      documentName: "Approved site plans & Blueprints",
      required: true,
      files: null,
    },
    { documentName: "Additional Documents", required: false, files: [] },
  ];

  const [documents, setDocuments] = useState(initialDocuments);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="mt-4">
        <h1 className="text-2xl font-bold">Upload Documents</h1>
        <p className="text-gray-600">Upload all your documents here</p>
      </div>

      <Paper withBorder radius="md" p="lg">
        <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="lg">
          {documents.map((doc, idx) => {
            return (
              <Box key={idx}>
                <Text
                  style={{
                    fontWeight: 500,
                  }}
                >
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
                  onDrop={(newFiles) => {
                    setDocuments((prev) => {
                      const updated = [...prev];
                      if (Array.isArray(doc.files)) {
                        updated[idx].files = [
                          ...updated[idx].files,
                          ...newFiles,
                        ];
                      } else {
                        updated[idx].files = newFiles;
                      }
                      return updated;
                    });
                  }}
                />
              </Box>
            );
          })}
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
        >
          Back
        </Button>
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
          >
            Save as drafts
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
          >
            Next
          </Button>
        </div>
      </div>

      {/* 
      <Paper p="lg" shadow="sm">
        <Flex
          direction={{ base: "column", md: "row" }}
          justify="space-between"
          align="stretch"
          gap={12}
          className="h-full"
        >
          <div className="w-full space-y-4">
            <InfoHeading>
              <span className="font-semibold text-lg">
                Property Registration Document
              </span>{" "}
              <br />
              Select the type of property registration do you have for this
              property
            </InfoHeading>

            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              {OPTIONS.map((opt) => (
                <RadioCard
                  key={opt.value}
                  value={opt.value}
                  label={opt.label}
                  selected={registeryDoc}
                  onChange={setRegisteryDocs}
                />
              ))}
            </SimpleGrid>
          </div>

          <div className="hidden lg:block w-px bg-gray-200" />
          {propertyFile === null ? (
            <UploadBox
              onDrop={setPropertyFile}
              helperText={
                registeryDoc
                  ? propertyFile
                    ? `Selected: ${propertyFile.name}`
                    : "Drop or browse a file"
                  : "Pick a registration type first"
              }
              disabled={!registeryDoc}
            />
          ) : (
            <UploadedDocument
              name={propertyFile.name}
              size={propertyFile.size}
              onRemove={() => {
                setRegisteryDocs(null);
                setPropertyFile(null);
              }}
            />
          )}
        </Flex>
      </Paper>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <Paper shadow="sm" p="lg">
          <InfoHeading>
            <span className="font-semibold text-lg">Owner Verification</span>{" "}
            <br />
            Select your documents here
          </InfoHeading>

          <Select
            label="Select Document"
            placeholder="Choose a document type"
            checkIconPosition="right"
            data={OWNER_DOC_OPTIONS}
            value={ownerDocName}
            onChange={setOwnerDocName}
            comboboxProps={{ withinPortal: false }}
            size="md"
            styles={{
              label: { fontSize: "0.9rem", fontWeight: 500, color: "#374151" },
              input: {
                fontSize: "0.9rem",
                borderRadius: "9999px",
                paddingLeft: "1rem",
                paddingRight: "1rem",
              },
            }}
          />

          <div className="mt-4">
            {!ownerFile ? (
              <UploadBox
                onDrop={setOwnerFile}
                helperText={
                  ownerDocName
                    ? ownerFile
                      ? `Selected: ${ownerFile.name}`
                      : "Drop or browse a file"
                    : "Choose a document first"
                }
                disabled={!ownerDocName}
              />
            ) : (
              <UploadedDocument
                name={ownerFile.name}
                size={ownerFile.size}
                onRemove={() => {
                  setOwnerDocName(null);
                  setOwnerFile(null);
                }}
              />
            )}
          </div>
        </Paper>

        {extraDocs.map((row, idx) => (
          <div key={idx} className="relative">
            <Paper
              shadow="md"
              p="lg"
              styles={{
                position: "relative",
              }}
            >
              <InfoHeading>
                <span className="font-semibold text-lg">
                  Additional Verification
                </span>{" "}
                <br />
                Enter your documents here
              </InfoHeading>
              <TextInput
                label="Enter your document name"
                size="md"
                styles={{
                  label: {
                    fontSize: "0.9rem",
                    fontWeight: 500,
                    color: "#374151",
                  },
                  input: {
                    fontSize: "0.9rem",
                    borderRadius: "9999px",
                    paddingLeft: "1rem",
                    paddingRight: "1rem",
                  },
                }}
                value={row.documentType}
                onChange={(e) =>
                  updateExtra(idx, { documentType: e.target.value })
                }
              />
              <div className="mt-4">
                {!row.document ? (
                  <UploadBox
                    onDrop={(file) => updateExtra(idx, { document: file })}
                    disabled={!row.documentType}
                    helperText={
                      row.document
                        ? `Selected: ${row.document.name}`
                        : "Drop or browse a file"
                    }
                  />
                ) : (
                  <UploadedDocument
                    name={row.document.name}
                    size={row.document.size}
                    onRemove={() =>
                      updateExtra(idx, { document: null, documentType: "" })
                    }
                  />
                )}
              </div>
              <div className="absolute top-4 right-4">
                <ActionIcon
                  variant="subtle"
                  aria-label="Remove"
                  onClick={() => removeExtra(idx)}
                  title="Remove"
                >
                  <IconTrash size={18} />
                </ActionIcon>
              </div>
            </Paper>
          </div>
        ))}

        <AddMoreBox onClick={addExtra} />
      </SimpleGrid> */}

      {/* Footer */}
      {/* <div className="flex items-center justify-between mt-4 pt-6 border-t border-gray-200">
        <Button
          variant="subtle"
          color="gray"
          leftSection={<IconArrowLeft size={16} />}
          onClick={onBack}
        >
          Back
        </Button>

        <Button
          className="bg-cyan-500 hover:bg-cyan-600"
          rightSection={<IconArrowRight size={16} />}
        >
          Continue
        </Button>
      </div> */}
    </div>
  );
};

export default DocumentsStep;
