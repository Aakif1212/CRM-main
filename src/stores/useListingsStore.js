import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const useListingsStore = create(
  persist(
    (set, get) => ({
      // ========== LOCATION STATE ==========
      location_country: "",
      location_city: "",
      location_streetAddress: "",
      location_street_number: "",
      location_postalCode: "",
      location_neighborhood: "",
      location_latitude: null,
      location_longitude: null,

      setLocation_country: (v) => set({ location_country: v }),
      setLocation_city: (v) => set({ location_city: v }),
      setLocation_streetAddress: (v) => set({ location_streetAddress: v }),
      setLocation_street_number: (v) => set({ location_street_number: v }),
      setLocation_postalCode: (v) => set({ location_postalCode: v }),
      setLocation_neighborhood: (v) => set({ location_neighborhood: v }),
      setLocation_latitude: (v) => set({ location_latitude: v }),
      setLocation_longitude: (v) => set({ location_longitude: v }),

      resetLocationData: () =>
        set({
          location_country: "",
          location_city: "",
          location_streetAddress: "",
          location_street_number: "",
          location_postalCode: "",
          location_neighborhood: "",
          location_latitude: null,
          location_longitude: null,
        }),

      // ========== MEDIA STATE ==========
      media_items: [],
      setMedia_items: (v) => set({ media_items: v }),
      resetMediaData: () => set({ media_items: [] }),

      // ========== MEDIA GALLERY IMAGES STATE ==========
      media_gallery_images: [],
      setMedia_gallery_images: (v) => set({ media_gallery_images: v }),
      resetMediaGalleryData: () => set({ media_gallery_images: [] }),

      // ========== OVERVIEW STATE ==========
      overview_propertyName: "",
      overview_propertyType: "",
      overview_numberOfRooms: 0,
      overview_numberOfBathrooms: 0,
      overview_propertySizeValue: 0,
      overview_propertySizeUnit: "sqm",
      overview_floorNumber: 0,
      overview_houseCondition: "",
      overview_shortDescription: "",
      overview_amenities: [],
      overview_images: [],
      overview_hasPrivateParking: false,
      overview_privateParkingQuantity: 0,
      overview_hasGarden: false,
      overview_gardenSizeValue: 0,
      overview_gardenSizeUnit: "sqm",
      overview_hasBalcony: false,
      overview_balconyDav: [],

      // Setters for overview fields
      setOverview_propertyName: (v) => set({ overview_propertyName: v }),
      setOverview_propertyType: (v) => set({ overview_propertyType: v }),
      setOverview_numberOfRooms: (v) => set({ overview_numberOfRooms: v }),
      setOverview_numberOfBathrooms: (v) => set({ overview_numberOfBathrooms: v }),
      setOverview_propertySizeValue: (v) => set({ overview_propertySizeValue: v }),
      setOverview_propertySizeUnit: (v) => set({ overview_propertySizeUnit: v }),
      setOverview_floorNumber: (v) => set({ overview_floorNumber: v }),
      setOverview_houseCondition: (v) => set({ overview_houseCondition: v }),
      setOverview_shortDescription: (v) => set({ overview_shortDescription: v }),
      setOverview_amenities: (v) => set({ overview_amenities: v }),
      setOverview_images: (v) => set({ overview_images: v }),
      setOverview_hasPrivateParking: (v) => set({ overview_hasPrivateParking: v }),
      setOverview_privateParkingQuantity: (v) => set({ overview_privateParkingQuantity: v }),
      setOverview_hasGarden: (v) => set({ overview_hasGarden: v }),
      setOverview_gardenSizeValue: (v) => set({ overview_gardenSizeValue: v }),
      setOverview_gardenSizeUnit: (v) => set({ overview_gardenSizeUnit: v }),
      setOverview_hasBalcony: (v) => set({ overview_hasBalcony: v }),
      setOverview_balconyDav: (v) => set({ overview_balconyDav: v }),

      // Bulk update for overview
      setOverviewData: (data) => set({
        overview_propertyName: data.propertyName ?? "",
        overview_propertyType: data.propertyType ?? "",
        overview_numberOfRooms: data.numberOfRooms ?? 0,
        overview_numberOfBathrooms: data.numberOfBathrooms ?? 0,
        overview_propertySizeValue: data.propertySizeValue ?? 0,
        overview_propertySizeUnit: data.propertySizeUnit ?? "sqm",
        overview_floorNumber: data.floorNumber ?? 0,
        overview_houseCondition: data.houseCondition ?? "",
        overview_shortDescription: data.shortDescription ?? "",
        overview_amenities: data.amenities ?? [],
        overview_images: data.images ?? [],
        overview_hasPrivateParking: data.hasPrivateParking ?? false,
        overview_privateParkingQuantity: data.privateParkingQuantity ?? 0,
        overview_hasGarden: data.hasGarden ?? false,
        overview_gardenSizeValue: data.gardenSizeValue ?? 0,
        overview_gardenSizeUnit: data.gardenSizeUnit ?? "sqm",
        overview_hasBalcony: data.hasBalcony ?? false,
        overview_balconyDav: data.balconyDav ?? [],
      }),

      // Get all overview data as an object
      getOverviewData: () => {
        const state = get();
        return {
          propertyName: state.overview_propertyName,
          propertyType: state.overview_propertyType,
          numberOfRooms: state.overview_numberOfRooms,
          numberOfBathrooms: state.overview_numberOfBathrooms,
          propertySizeValue: state.overview_propertySizeValue,
          propertySizeUnit: state.overview_propertySizeUnit,
          floorNumber: state.overview_floorNumber,
          houseCondition: state.overview_houseCondition,
          shortDescription: state.overview_shortDescription,
          amenities: state.overview_amenities,
          images: state.overview_images,
          hasPrivateParking: state.overview_hasPrivateParking,
          privateParkingQuantity: state.overview_privateParkingQuantity,
          hasGarden: state.overview_hasGarden,
          gardenSizeValue: state.overview_gardenSizeValue,
          gardenSizeUnit: state.overview_gardenSizeUnit,
          hasBalcony: state.overview_hasBalcony,
          balconyDav: state.overview_balconyDav,
        };
      },

      // Reset overview data
      resetOverviewData: () =>
        set({
          overview_propertyName: "",
          overview_propertyType: "",
          overview_numberOfRooms: 0,
          overview_numberOfBathrooms: 0,
          overview_propertySizeValue: 0,
          overview_propertySizeUnit: "sqm",
          overview_floorNumber: 0,
          overview_houseCondition: "",
          overview_shortDescription: "",
          overview_amenities: [],
          overview_images: [],
          overview_hasPrivateParking: false,
          overview_privateParkingQuantity: 0,
          overview_hasGarden: false,
          overview_gardenSizeValue: 0,
          overview_gardenSizeUnit: "sqm",
          overview_hasBalcony: false,
          overview_balconyDav: [],
        }),

      // ========== VIEW STATE ==========
      view_views: [],
      setView_views: (v) => set({ view_views: v }),
      resetViewData: () => set({ view_views: [] }),

      // ========== ROOMS STATE ==========
      rooms_rooms: [],
      setRooms_rooms: (v) => set({ rooms_rooms: v }),
      resetRoomsData: () => set({ rooms_rooms: [] }),

      // ========== BUILDING STATE ==========
      building_isPropertyInBuilding: false,
      building_yearOfConstruction: null,
      building_totalFloorsInBuilding: 0,
      building_buildingCondition: "",
      building_hasElevator: false,
      building_elevatorQuantity: 0,
      building_hasStorageRoom: false,
      building_storageQuantity: 0,
      building_hasParking: false,
      building_parkingQuantity: 0,
      building_hasAccessibilityFeatures: false,
      building_accessibilityFeatures: [],
      building_hasMonthlyMaintenance: false,
      building_maintenanceAmount: 0,
      building_maintenanceCurrency: "USD",
      building_images: [],
      building_amenities: [],

      // Bulk update for building
      setBuildingData: (data) => set({
        building_isPropertyInBuilding: data.isPropertyInBuilding ?? false,
        building_yearOfConstruction: data.yearOfConstruction ?? null,
        building_totalFloorsInBuilding: data.totalFloorsInBuilding ?? 0,
        building_buildingCondition: data.buildingCondition ?? "",
        building_hasElevator: data.hasElevator ?? false,
        building_elevatorQuantity: data.elevatorQuantity ?? 0,
        building_hasStorageRoom: data.hasStorageRoom ?? false,
        building_storageQuantity: data.storageQuantity ?? 0,
        building_hasParking: data.hasParking ?? false,
        building_parkingQuantity: data.parkingQuantity ?? 0,
        building_hasAccessibilityFeatures: data.hasAccessibilityFeatures ?? false,
        building_accessibilityFeatures: Array.isArray(data.accessibilityFeatures) ? data.accessibilityFeatures : [],
        building_hasMonthlyMaintenance: data.hasMonthlyMaintenance ?? false,
        building_maintenanceAmount: data.maintenanceAmount ?? 0,
        building_maintenanceCurrency: data.maintenanceCurrency ?? "USD",
        building_images: Array.isArray(data.images) ? data.images : [],
        building_amenities: Array.isArray(data.amenities) ? data.amenities : [],
      }),

      // Get all building data as an object
      getBuildingData: () => {
        const state = get();
        return {
          isPropertyInBuilding: state.building_isPropertyInBuilding,
          yearOfConstruction: state.building_yearOfConstruction,
          totalFloorsInBuilding: state.building_totalFloorsInBuilding,
          buildingCondition: state.building_buildingCondition,
          hasElevator: state.building_hasElevator,
          elevatorQuantity: state.building_elevatorQuantity,
          hasStorageRoom: state.building_hasStorageRoom,
          storageQuantity: state.building_storageQuantity,
          hasParking: state.building_hasParking,
          parkingQuantity: state.building_parkingQuantity,
          hasAccessibilityFeatures: state.building_hasAccessibilityFeatures,
          accessibilityFeatures: state.building_accessibilityFeatures,
          hasMonthlyMaintenance: state.building_hasMonthlyMaintenance,
          maintenanceAmount: state.building_maintenanceAmount,
          maintenanceCurrency: state.building_maintenanceCurrency,
          images: state.building_images,
          amenities: state.building_amenities,
        };
      },

      // Reset building data
      resetBuildingData: () =>
        set({
          building_isPropertyInBuilding: false,
          building_yearOfConstruction: null,
          building_totalFloorsInBuilding: 0,
          building_buildingCondition: "",
          building_hasElevator: false,
          building_elevatorQuantity: 0,
          building_hasStorageRoom: false,
          building_storageQuantity: 0,
          building_hasParking: false,
          building_parkingQuantity: 0,
          building_hasAccessibilityFeatures: false,
          building_accessibilityFeatures: [],
          building_hasMonthlyMaintenance: false,
          building_maintenanceAmount: 0,
          building_maintenanceCurrency: "USD",
          building_images: [],
          building_amenities: [],
        }),

      // ========== DOCUMENTS STATE ==========
      documents_documents: null,
      setDocuments_documents: (v) => set({ documents_documents: v }),
      getDocumentsData: () => {
        const state = get();
        return state.documents_documents;
      },
      resetDocumentsData: () => set({ documents_documents: null }),

      // ========== STAY TYPES STATE ==========
      stayTypes_forSale: null,
      stayTypes_forRent: null,
      stayTypes_shortTerm: null,
      setStayTypesData: (data) => set({
        stayTypes_forSale: data.forSale ?? null,
        stayTypes_forRent: data.forRent ?? null,
        stayTypes_shortTerm: data.shortTerm ?? null,
      }),
      getStayTypesData: () => {
        const state = get();
        return {
          forSale: state.stayTypes_forSale,
          forRent: state.stayTypes_forRent,
          shortTerm: state.stayTypes_shortTerm,
        };
      },
      resetStayTypesData: () =>
        set({
          stayTypes_forSale: null,
          stayTypes_forRent: null,
          stayTypes_shortTerm: null,
        }),

      // ========== CURRENT STEP STATE ==========
      current_step: 0,
      setCurrent_step: (v) => set({ current_step: v }),
      resetCurrentStep: () => set({ current_step: 0 }),

      // ========== PROPERTY ID (for tracking which property data belongs to) ==========
      current_propertyId: null,
      setCurrent_propertyId: (id) => set({ current_propertyId: id }),

      // ========== RESET ALL DATA ==========
      resetAllData: () =>
        set({
          // Location
          location_country: "",
          location_city: "",
          location_streetAddress: "",
          location_street_number: "",
          location_postalCode: "",
          location_neighborhood: "",
          location_latitude: null,
          location_longitude: null,
          // Media
          media_items: [],
          media_gallery_images: [],
          // Overview
          overview_propertyName: "",
          overview_propertyType: "",
          overview_numberOfRooms: 0,
          overview_numberOfBathrooms: 0,
          overview_propertySizeValue: 0,
          overview_propertySizeUnit: "sqm",
          overview_floorNumber: 0,
          overview_houseCondition: "",
          overview_shortDescription: "",
          overview_amenities: [],
          overview_images: [],
          overview_hasPrivateParking: false,
          overview_privateParkingQuantity: 0,
          overview_hasGarden: false,
          overview_gardenSizeValue: 0,
          overview_gardenSizeUnit: "sqm",
          overview_hasBalcony: false,
          overview_balconyDav: [],
          // View
          view_views: [],
          // Rooms
          rooms_rooms: [],
          // Building
          building_isPropertyInBuilding: false,
          building_yearOfConstruction: null,
          building_totalFloorsInBuilding: 0,
          building_buildingCondition: "",
          building_hasElevator: false,
          building_elevatorQuantity: 0,
          building_hasStorageRoom: false,
          building_storageQuantity: 0,
          building_hasParking: false,
          building_parkingQuantity: 0,
          building_hasAccessibilityFeatures: false,
          building_accessibilityFeatures: [],
          building_hasMonthlyMaintenance: false,
          building_maintenanceAmount: 0,
          building_maintenanceCurrency: "USD",
          building_images: [],
          building_amenities: [],
          // Stay Types
          stayTypes_forSale: null,
          stayTypes_forRent: null,
          stayTypes_shortTerm: null,
          // Documents
          documents_documents: null,
          // Current Step
          current_step: 0,
          current_propertyId: null,
        }),
    }),
    {
      name: "user-listings-store",
      storage: createJSONStorage(() => localStorage),
    }
  )
);