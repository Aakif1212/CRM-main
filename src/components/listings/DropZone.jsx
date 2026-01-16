// components/RoomMediaDropzone.jsx
import React, { useState, useMemo } from "react";
import { Dropzone, IMAGE_MIME_TYPE, MIME_TYPES } from "@mantine/dropzone";
import { IconCloudUpload, IconX, IconPhoto } from "@tabler/icons-react";
import { Button, Group, rem } from "@mantine/core";

const MAX_FILE_SIZE_MB = 20;

export default function RoomMediaDropzone({
  value,
  onChange,
  accept = [
    ...IMAGE_MIME_TYPE,
    MIME_TYPES.mp4,
    MIME_TYPES.webm,
    MIME_TYPES.mov,
    MIME_TYPES.pdf,
  ],
  multiple = true,
  height = 220,
  className = "",
}) {
  const [rejected, setRejected] = useState([]);

  const totalSizeMB = useMemo(
    () => (value || []).reduce((s, f) => s + f.size, 0) / (1024 * 1024),
    [value]
  );

  const handleDrop = (files) => {
    const next = multiple ? [...(value || []), ...files] : files.slice(0, 1);
    onChange?.(next);
  };

  const handleReject = (items) => setRejected(items);

  const removeAt = (idx) => {
    const next = [...(value || [])];
    next.splice(idx, 1);
    onChange?.(next);
  };

  return (
    <div className={`w-full ${className}`}>
      <Dropzone
        onDrop={handleDrop}
        onReject={handleReject}
        accept={accept}
        multiple={multiple}
        maxSize={MAX_FILE_SIZE_MB * 1024 ** 2}
        className="
          rounded-2xl border border-dashed
          border-slate-300 dark:border-slate-600
          hover:border-slate-400 dark:hover:border-slate-500
          transition-colors
          bg-white dark:bg-slate-900
        "
        styles={{
          root: {
            height,
            padding: rem(16),
          },
          inner: {
            height: "100%",
          },
        }}
      >
        <div className="h-full w-full flex items-center justify-center text-center">
          <div>
            <div className="mx-auto flex  items-center justify-center ">
              <div className="w-[75px] h-[52px] mx-auto mb-4">
                <img
                  src="/icons/upload-icon.svg"
                  alt="upload icon"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <p className="text-lg font-semibold text-slate-800">
              Attach all the room media here
            </p>
          </div>
        </div>
      </Dropzone>

      {/* Small status row */}
      {/* <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span>{value?.length || 0} file(s) selected</span>
        <span>{totalSizeMB.toFixed(1)} MB total</span>
      </div> */}

      {/* Thumbnails / file list */}
      {!!(value && value.length) && (
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {value.map((f, idx) => {
            const isImage = f.type.startsWith("image/");
            const preview = isImage ? URL.createObjectURL(f) : null;
            return (
              <div
                key={`${f.name}-${idx}`}
                className="
                  group relative overflow-hidden rounded-xl border
                  border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800
                "
              >
                <div className="aspect-video w-full overflow-hidden">
                  {isImage ? (
                    <img
                      src={preview}
                      alt={f.name}
                      className="h-full w-full object-cover"
                      onLoad={() => URL.revokeObjectURL(preview)}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <IconPhoto className="opacity-60" />
                    </div>
                  )}
                </div>

                <div className="p-2 text-[11px]">
                  <div className="truncate font-medium">{f.name}</div>
                  <div className="text-slate-500">
                    {(f.size / (1024 * 1024)).toFixed(2)} MB
                  </div>
                </div>

                <button
                  onClick={() => removeAt(idx)}
                  className="
                    absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center
                    rounded-full bg-white/90 text-slate-700 shadow
                    hover:bg-white focus:outline-none
                  "
                  aria-label={`Remove ${f.name}`}
                >
                  <IconX size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Rejection summary */}
      {!!rejected.length && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Some files were rejected (type or size). Please try again.
        </div>
      )}

      {/* Optional action row */}
      {!!(value && value.length) && (
        <Group mt="md" justify="end">
          <Button variant="subtle" onClick={() => onChange?.([])}>
            Clear all
          </Button>
          <Button>Upload</Button>
        </Group>
      )}
    </div>
  );
}
