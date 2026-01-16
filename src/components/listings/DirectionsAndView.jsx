// DirectionsAndView.jsx
import React, { useMemo, useRef, useState } from "react";
import {
  Grid,
  Paper,
  Text,
  Radio,
  Checkbox,
  Image,
  Divider,
  Flex,
  Title,
  Stack,
  ActionIcon,
  Tooltip,
} from "@mantine/core";
import { FiPlus } from "react-icons/fi";
import { IconX } from "@tabler/icons-react";

export default function DirectionsAndViews({ value, onChange }) {
  const data = value || [];
  const [activeDirIdx, setActiveDirIdx] = useState(0);
  const fileInputRef = useRef(null);

  const activeDir = data[activeDirIdx];

  const setData = (updater) => {
    const next = typeof updater === "function" ? updater(data) : updater;
    onChange?.(next);
  };

  const toggleView = (viewId) => {
    setData((prev) =>
      prev.map((d, idx) => {
        if (idx !== activeDirIdx) return d;
        const views = d.views.map((v) =>
          v.id === viewId ? { ...v, selected: !v.selected } : v
        );
        return { ...d, views };
      })
    );
  };

  const openUpload = () => fileInputRef.current?.click();

  const handleUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const readers = files.map(
      (f) =>
        new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(r.result);
          r.onerror = rej;
          r.readAsDataURL(f);
        })
    );

    Promise.all(readers).then((images) => {
      setData((prev) =>
        prev.map((d, idx) => {
          if (idx !== activeDirIdx) return d;
          return { ...d, images: [...(d.images || []), ...images] }; // ← save on direction
        })
      );
    });

    e.target.value = "";
  };

  const removeImage = (imgIndex) => {
    setData((prev) =>
      prev.map((d, idx) => {
        if (idx !== activeDirIdx) return d;
        const nextImages = (d.images || []).filter((_, i) => i !== imgIndex);
        return { ...d, images: nextImages };
      })
    );
  };

  const anySelectedInActiveDir = useMemo(
    () => Boolean(activeDir?.views?.some((v) => v.selected)),
    [activeDir]
  );

  const showUploadArea =
    Boolean(activeDir) && (anySelectedInActiveDir || (activeDir.images?.length ?? 0) > 0);

  return (
    <>
      <Title order={3} mb="xs">
        Choose views for each direction and attach images per direction
      </Title>
      <Text c="dimmed" mb="md">
        Uploads are saved to the active direction (e.g., “North”) and persist even if you uncheck views.
      </Text>

      <Grid gutter={12} align="stretch">
        {/* Directions list */}
        <Grid.Col span={{ base: 12, lg: 2 }}>
          <Paper radius="md" className="!p-0 !m-0">
            <div style={{ display: "grid", gap: 8 }}>
              {data.map((dir, idx) => {
                const selected = idx === activeDirIdx;
                return (
                  <Paper
                    key={dir.direction}
                    shadow={selected ? "sm" : undefined}
                    className={`cursor-pointer ${selected ? "!bg-brand-gray-main" : ""}`}
                    radius="md"
                    p="sm"
                    onClick={() => setActiveDirIdx(idx)}
                  >
                    <Radio checked={selected} readOnly label={dir.direction} />
                  </Paper>
                );
              })}
            </div>
          </Paper>
        </Grid.Col>

        {/* Views + upload/gallery */}
        <Grid.Col span={{ base: 12, lg: 10 }}>
          <Paper p="md" shadow="sm" radius="md" className="h-full !bg-brand-gray-main">
            <Flex gap={10} direction={{ base: "column", md: "row" }} className="h-full">
              {/* Views */}
              <Stack className="w-full">
                <Text fw={400} mb="sm">
                  Select the views for <strong>{activeDir?.direction}</strong>
                </Text>
                <Grid gutter={10}>
                  {activeDir?.views.map((view) => (
                    <Grid.Col span={{ base: 4 }} key={view.id}>
                      <Checkbox
                        checked={!!view.selected}
                        onClick={() => toggleView(view.id)}
                        readOnly
                        radius="md"
                        label={view.name}
                        styles={{ label: { fontWeight: 600 } }}
                      />
                    </Grid.Col>
                  ))}
                </Grid>
              </Stack>

              <Divider orientation="vertical" className="hidden md:block h-full" style={{ alignSelf: "stretch" }} />

              {/* Upload + gallery for the direction */}
              <Stack className="w-full">
                <Text fw={400} mb="sm">
                  Attach the view images for the selected view
                </Text>

                {showUploadArea ? (
                  <Flex wrap="wrap" gap={10}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUpload}
                      style={{ display: "none" }}
                    />

                    {/* Upload tile */}
                    <Paper
                      withBorder
                      radius="lg"
                      p="md"
                      onClick={openUpload}
                      className="!flex items-center justify-center size-18 !bg-brand-gray-light cursor-pointer"
                      aria-label="Upload images for this direction"
                    >
                      <FiPlus size={18} />
                    </Paper>

                    {/* Direction-level thumbnails */}
                    {(activeDir?.images || []).map((src, idx) => (
                      <Paper key={idx} radius="lg" className="size-18 overflow-hidden relative" tabIndex={0}>
                        <Image src={src} alt="" className="!size-18" fit="cover" />
                        <div className="absolute top-1 right-1">
                          <Tooltip label="Remove image" withArrow>
                            <ActionIcon
                              size="sm"
                              radius="xl"
                              variant="filled"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(idx);
                              }}
                              aria-label="Remove image"
                            >
                              <IconX size={14} />
                            </ActionIcon>
                          </Tooltip>
                        </div>
                      </Paper>
                    ))}
                  </Flex>
                ) : (
                  // When nothing selected and no images yet
                  <Text c="dimmed">Select at least one view to show the upload option</Text>
                )}
              </Stack>
            </Flex>
          </Paper>
        </Grid.Col>
      </Grid>
    </>
  );
}
