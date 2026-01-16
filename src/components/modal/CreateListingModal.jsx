import React from "react";
import { Modal } from "@mantine/core";
import AddRoom from "./AddRoom";

const CreateListingModal = (props) => {
  const { opened, onClose, view, styles = {}, title, ...viewProps } = props;
  const customStyles = {
    ...styles,
    title: {
      ...(styles.title || {}),
      fontSize: "24px",
      fontWeight: 700,
      margin: 0,
      padding: 0,
    },
    content: {
      ...(styles.content || {}), // Ensure content transitions are smooth
      transition: "opacity 300ms ease-in-out",
    },
    body: {
      ...(styles.body || {}),
      // Apply additional styles to the body for smoother rendering
      transform: "translateZ(0)",
      paddingLeft: "4px",
      paddingRight: "0px",
      paddingBottom: "0px",
    },
    inner: {
      ...(styles.inner || {}),
      // Improve animation performance
      perspective: "1000px",
    },
    header: {
      ...(styles.header || {}),
      position: "relative",
      marginTop: 0,
      minHeight: 30,
    },
    close: {
      ...(styles.close || {}),
      // Position close button at top right
      position: "absolute",
      top: "5px",
      right: "0px",
      zIndex: 10,
    },
  };

  const viewComponents = {
    add_room: <AddRoom {...viewProps} />,
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      radius={"lg"}
      size={ 600}
      centered={true}
      title={title}
      zIndex={250}
      overlayProps={{
        backgroundOpacity: 0.75,
        color: "#000",
        blur: 2,
        transitionProps: {
          duration: 300,
          timingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
        },
      }}
      styles={customStyles}
      transitionProps={{
        duration: 300,
        timingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
      }}
      withCloseButton={true}
    >
      {viewComponents[view]}
    </Modal>
  );
};

export default CreateListingModal;
