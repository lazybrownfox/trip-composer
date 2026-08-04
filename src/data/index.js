import chine from "./chine";
import coteDIvoire from "./cote-d-ivoire";
import france from "./france";
import georgie from "./georgie";
import icelande from "./icelande";
import italie from "./italie";
import russie from "./russie";
import suisse from "./suisse";
import turquie from "./turquie";
import usa from "./usa";

export const destinations = [france, italie, georgie, chine, turquie, icelande, coteDIvoire, usa, russie, suisse];

export const destinationById = Object.fromEntries(
  destinations.map((destination) => [destination.id, destination]),
);

export const destinationByCountryId = Object.fromEntries(
  destinations.map((destination) => [destination.countryId, destination]),
);

export function regionsOf(destination) {
  if (!destination?.regions?.length) return [];
  return destination.regions.filter((region) =>
    destination.cities.some((city) => city.region === region.id),
  );
}

export function citiesOf(destination, focus) {
  if (!focus) return destination.cities;
  return destination.cities.filter((city) => city.region === focus);
}
