import React, { createContext, useContext, useState } from "react";
import propertyData from "../json/propertyData.js";
import { STATE } from "../utils/stateConstants";
import { toast } from "react-toastify";
import { getSingleRegisteredLands } from "../services/landRegistry.js";
const PropertyContext = createContext();

export const PropertyProvider = ({ children }) => {
  const [activeTab, setActiveTab] = useState("All");
  const [category, setCategory] = useState("All");

  const onActiveTab = (activeTab, category) => {
    setActiveTab(activeTab);
    setCategory(category);
  };

  const [showParent, setShowParent] = useState(true);
  const [singleSelection, setSingleSelection] = useState(null);
  const [showProperty, setShowProperty] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [propData, setPropData] = useState(propertyData);
  const [propertyId,setPropertyId] = useState(null)
  const [status, setStatus] = useState(STATE.IDLE);

  const selectedPropertyData = propData.find(
    (property) => property.id === selectedProperty?.id
  );

  const onPropertyClick = (id) => {
    setShowProperty(true);
    setShowParent(false);
    setSelectedProperty(id);
  };

  const onBackClick = () => {
    setShowProperty(false);
    setShowParent(true);
  };

  const handleSingleSelection = (data) => {
    setSingleSelection(data)
  }

  const fetchSingleRegistry = async (id) => {
    setStatus(STATE.LOADING);
    try {
      const response = await getSingleRegisteredLands(id);
      console.log(response.data.data, "oijuh[poiu");
      setSingleSelection(response.data.data.records);
      setStatus(STATE.SUCCESS);

      // setStatus(STATE.SUCCESS);
    } catch (err) {
      if (err.response.status === 401) {
        toast.info("Session Expired. Please Login.");
      } else {
        toast.error(err?.message);
        console.log(err);
        setStatus(STATE.ERROR);
        return;
      }
    }
  };

  return (
    <PropertyContext.Provider
      value={{
        activeTab,
        setActiveTab,
        onActiveTab,
        category,
        setCategory,
        showParent,
        setShowParent,
        showProperty,
        setShowProperty,
        selectedProperty,
        setSelectedProperty,
        propData,
        setPropData,
        selectedPropertyData,
        onPropertyClick,
        onBackClick,
        handleSingleSelection,
        singleSelection,
        setPropertyId,
        propertyId,
        fetchSingleRegistry,
        handleSingleSelection,
        status
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperty = () => {
  return useContext(PropertyContext);
};
