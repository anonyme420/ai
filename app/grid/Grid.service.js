import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
});



export const generateGrid = async () => {
  return API.post("/grid/generate").then(res => res.data);
};

export const regenerateGrid = async () => {
  return API.post("/grid/regenerate").then(res => res.data);
};


export const getInitialState = async () => {
  return API.get("/grid/initialState").then(res => res.data);
};

export const getTraffic = async () => {
  const response = await API.get("/grid/traffic");
  // Log the response size for debugging
  const dataSize = JSON.stringify(response.data).length;
  console.log(`Traffic API response size: ${(dataSize / 1024).toFixed(2)} KB`);
  return response.data;
};

export const getStores = async () => {
  return API.get("/grid/stores").then(res => res.data);
};

export const getDestinations = async () => {
  return API.get("/grid/destinations").then(res => res.data);
};

export const getTunnels = async () => {
  return API.get("/grid/tunnels").then(res => res.data);
};

export const getGridSize = async () => {
  return API.get("/grid/size").then(res => res.data);
};

export const getCounts = async () => {
  return API.get("/grid/counts").then(res => res.data);
};



export const setStrategy = async (name) => {
  return API.post(`/strategy?name=${name}`).then(res => res.data);
};



export const plan = async (strategy = null) => {
  const url = strategy ? `/plan?strategy=${strategy}` : "/plan";
  return API.post(url).then(res => res.data);
};

export const planForGoal = async (goal, strategy = null) => {
  const url = strategy
    ? `/plan/goal?goal=${goal}&strategy=${strategy}`
    : `/plan/goal?goal=${goal}`;
  return API.post(url).then(res => res.data);
};

