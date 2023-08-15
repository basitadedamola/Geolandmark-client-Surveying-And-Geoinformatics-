import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polygon,
  Circle,
  useMapEvents,
} from "react-leaflet";
import React, { useState, useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { calculatePolygonCenter } from "../utils/centerPointCoversion";
import Logo from "../assets/dashboard/logo.svg";
import Point from "../assets/marketplace/point.svg";
import L from "leaflet";
import { useProperty } from "../contexts/propertyContext";
import { CartesianToGeographic } from "../utils/coordinateConversion";
import {
  getRegisteredLands,
  getSingleRegisteredLands,
} from "../services/landRegistry";

import { useLocation } from "react-router-dom";

// const cartesianCoordinates = [
//   [532539.515,779723.347], // Point 1 (x, y)
//   [532601.441,779579.762], // Point 2 (x, y)
//   [532442.258,779514.392], // Point 3 (x, y)
//   [532381.8557,79660.350], // Point 4 (x, y)
// ];

export const BaseMap = () => {
  const [fetchedData, setFetchedData] = useState([]);

  const fetchLandsRegistry = async () => {
    const response = await getRegisteredLands();
    console.log(response.data.data.records, "resMap");
    setFetchedData(response.data.data.records);
  };

  // Fetch user Lands Data on page load
  useEffect(() => {
    fetchLandsRegistry();
  }, []);

  const getAllCoordinates = fetchedData.map((data) => {
    return data.geographicCoordinates.map((cord) => {
      const point = Object.values(cord)[0];
      return [point.px, point.py];
    });
  });
  // const convertedCooordinate = getAllCoordinates.map((cord) => {
  //   let index = 0
  //   const point = Object.values(cord)[index ++];
  //   const geographicCoordinate = cartesianToGeographic(point[0], point[1]);
  //   return geographicCoordinate;
  // });
  const convertedCooordinate = getAllCoordinates.map((cord) => {
    const geographicCoordinates = cord.map((point) =>
      CartesianToGeographic(point[0], point[1])
    );
    return geographicCoordinates;
  });

  console.log(getAllCoordinates, "allCoordinates", convertedCooordinate);

  //   const center = [6892756, 528415]; // Coordinates for the map center
  //   const zoom = 5;
  const zoom = 10;
  const location = [7.508854, 4.544375]; // Coordinates for the map center (Nigeria)

  const icon = L.icon({
    iconUrl: Logo,
    iconSize: [26, 26],
    iconAnchor: [6, 24],
    popupAnchor: [0, -15],
    shadowUrl: null,
    shadowSize: null,
    shadowAnchor: [13, 28],
  });
  const pointIcon = L.icon({
    iconUrl: Point,
    iconSize: [64, 64],
    iconAnchor: [12, 32],
    popupAnchor: null,
    shadowUrl: null,
    shadowSize: null,
    shadowAnchor: null,
  });

  const epcotCenter = [7.466648, 4.566644];

  return (
    <div className="w-full h-[80vh] bg-gray-100  rounded-[2vh] border border-4 border-[#009FBD">
      <MapContainer
        center={location}
        zoom={zoom}
        className="h-full rounded-[40px] "
      >
        {/* Add the map tile layer */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap contributors"
        />
        {/* Add a Polygon */}
        <Circle center={epcotCenter} color="magenta" radius={10000} />
        {convertedCooordinate.map((coordinate, index) => {
          const cordCent = calculatePolygonCenter(coordinate);
          return (
            <>
              <Polygon positions={coordinate} pathOptions={{ color: "red" }} />
              <Marker icon={icon} position={coordinate[1]}></Marker>
            </>
          );
        })}

        {/* Add a marker */}
      </MapContainer>
    </div>
  );
};
export const ExtendedBaseMap = () => {
  const LocationMarker = () => {
    const map = useMapEvents({
      locationfound(e) {
        const { lat, lng } = e.latlng;
        const radius = e.accuracy;

        L.circle(e.latlng, {
          radius,
          fillColor: "green",
          color: "green",
          fillOpacity: 0.5,
        }).addTo(map);

        L.marker(e.latlng).addTo(map).bindPopup("You are here").openPopup();
      },
      locationerror(e) {
        alert(`Unable to determine location: ${e.message}`);
      },
    });

    useEffect(() => {
      map.locate({ setView: true, watch: true, maxZoom: 16 });
    }, [map]);

    return null;
  };

  return (
    <MapContainer center={[0, 0]} zoom={13} style={{ height: "500px" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <LocationMarker />
    </MapContainer>
  );
};

export const ExtendedBaseMaps = () => {
  const [fetchedData, setFetchedData] = useState([]);
  const mapRef = useRef();

  useEffect(() => {
    const { current } = mapRef;
    console.log(mapRef.current);
    if (current && current.leafletElement) {
      const map = current.leafletElement;
      console.log(current, "vv");
      if (map.on) {
        map.on("locationfound", handleOnLocationFound);
        map.on("locationerror", handleOnLocationError);
      }

      return () => {
        if (map.off) {
          map.off("locationfound", handleOnLocationFound);
          map.off("locationerror", handleOnLocationError);
        }
      };
    }
  }, [mapRef.current]);

  function handleOnLocationFound(event) {
    const { current } = mapRef;
    let circle;
    if (current && current.leafletElement) {
      const map = current.leafletElement;
      const latlng = event.latlng;
      const radius = event.accuracy;
      circle = L.circle(latlng, {
        radius,
        fillColor: "green",
        color: "green",
        fillOpacity: 0.5,
      });
      circle.addTo(map);
    }
    console.log(circle, "circle", current);
  }

  function handleOnLocationError(error) {
    alert(`Unable to determine location: ${error.message}`);
  }

  const fetchLandsRegistry = async () => {
    const response = await getRegisteredLands();
    console.log(response.data.data.records, "resMap");
    setFetchedData(response.data.data.records);
  };

  useEffect(() => {
    fetchLandsRegistry();
  }, []);

  const getAllCoordinates = fetchedData.map((data) => {
    return data.geographicCoordinates.map((cord) => {
      const point = Object.values(cord)[0];
      return [point.px, point.py];
    });
  });

  const convertedCooordinate = getAllCoordinates.map((cord) => {
    const geographicCoordinates = cord.map((point) =>
      CartesianToGeographic(point[0], point[1])
    );
    return geographicCoordinates;
  });

  console.log(getAllCoordinates, "allCoordinates", convertedCooordinate);

  const zoom = 10;
  const location = [7.508854, 4.544375]; // Coordinates for the map center (Nigeria)

  const icon = L.icon({
    iconUrl: Logo,
    iconSize: [14, 14],
    iconAnchor: [6, 24],
    popupAnchor: null,
    shadowUrl: null,
    shadowSize: null,
    shadowAnchor: null,
  });

  const epcotCenter = [7.466648, 4.566644];

  return (
    <div className="relative z-0w-full h-[89.63vh] bg-gray-100  rounded-[2vh] border border-4 border-[#009FBD">
      <MapContainer
        center={location}
        zoom={zoom}
        className="h-full rounded-[40px] "
        ref={mapRef}
      >
        {/* Add the map tile layer */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap contributors"
        />
        {/* Add a Polygon */}
        {/* <Circle center={epcotCenter} color="magenta" radius={10000} /> */}
        {convertedCooordinate.map((coordinate, index) => {
          const cordCent = calculatePolygonCenter(coordinate);
          return (
            <React.Fragment key={index}>
              <Polygon positions={coordinate} pathOptions={{ color: "red" }} />
              <Marker icon={icon} position={coordinate[1]} />
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};

export const SingleBaseMap = ({ singleSelection }) => {
  // const [singleSelection, setSingleSelection] = useState([]);

  // const fetchLandsRegistry = async () => {
  //   const response = await getSingleRegisteredLands(id);
  //   console.log(response.data.data.records, "resMap");
  //   setSingleSelection(response.data.data.records);
  // };

  // // Fetch user Lands Data on page load
  // useEffect(() => {
  //   fetchLandsRegistry();
  // }, []);

  const zoom = 24;

  const icon = L.icon({
    iconUrl: Logo,
    iconSize: [26, 26],
    iconAnchor: [6, 24],
    popupAnchor: [0, -15],
    shadowUrl: null,
    shadowSize: null,
    shadowAnchor: [13, 28],
  });

  const pointIcon = L.icon({
    iconUrl: Point,
    iconSize: [64, 64],
    iconAnchor: [12, 32],
    popupAnchor: null,
    shadowUrl: null,
    shadowSize: null,
    shadowAnchor: null,
  });
  const cartesianCoordinates = [
    [7.508854, 4.544375],
    [7.493367, 4.577512],
    [7.466135, 4.531419],
    [7.4789, 4.516775],
  ];

  const cartesianCoordinatesData = [
    [
      singleSelection?.geographicCoordinates[0]?.point1?.px,
      singleSelection?.geographicCoordinates[0]?.point1?.py,
    ],
    [
      singleSelection?.geographicCoordinates[1]?.point2?.px,
      singleSelection?.geographicCoordinates[1]?.point2?.py,
    ],
    [
      singleSelection?.geographicCoordinates[2]?.point3?.px,
      singleSelection?.geographicCoordinates[2]?.point3?.py,
    ],
    [
      singleSelection?.geographicCoordinates[3]?.point4?.px,
      singleSelection?.geographicCoordinates[3]?.point4?.py,
    ],
  ];
  const convertedCooordinate = cartesianCoordinatesData.map((cord) => {
    const geographicCoordinate = CartesianToGeographic(cord[0], cord[1]);
    return geographicCoordinate;
  });

  // const area = L.GeometryUtil.geodesicArea(convertedCooordinate );

  // Calculate the area of the polygon defined by the coordinates

  console.log(convertedCooordinate, "----===-ff");

  const polygonCenter = calculatePolygonCenter(convertedCooordinate);
  const epcotCenter = [polygonCenter[1], polygonCenter[0]];
  const location = [polygonCenter[1], polygonCenter[0]]; // Coordinates for the map center (Nigeria)

  console.log(polygonCenter, "sedrfgvh");
  return (
    <div className="w-[40.0521vw] h-[45.6481vh] bg-gray-100  rounded-[2vh]">
      <MapContainer
        center={location}
        zoom={zoom}
        className="h-[45.6481vh] rounded-[40px]"
      >
        {/* Add the map tile layer */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap contributors"
        />
        {/* Add a Polygon */}
        <Polygon
          positions={convertedCooordinate}
          pathOptions={{ color: "red" }}
        />
        {/* Add a marker */}
        {/* {convertedCooordinate.map((coordinate, index) => (
          <Marker position={coordinate}></Marker>
        ))} */}
        <Marker icon={icon} position={epcotCenter}>
          <Popup>
            {singleSelection?.fullName},{singleSelection?.address}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};
