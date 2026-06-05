import { RoadEvent } from "../types/roadEvent";

let events: RoadEvent[] = [];

export const addEvent = (event: RoadEvent) => {
  events.push(event);
};

export const getEvents = () => {
  return events;
};

export const clearEvents = () => {
  events = [];
};
