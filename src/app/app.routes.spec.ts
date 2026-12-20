import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, provideRouter, Router, RouterOutlet, type Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';
import { beforeEach, expect, it } from 'vitest';
import { routes } from './app.routes';
import { legacyLegendMissions } from '../data/legend/legacy-missions';
import { mapMetadata } from '../data/maps/map-metadata';
import { loadMap } from '../domain/maps/map-loader';

@Component({ imports: [RouterOutlet], template: '<router-outlet />' })
class Page {
  confirmLeave() {
    return true;
  }
}

// Exercise the real redirects, matchers and guards without rendering the feature pages.
function routingOnly(routes: Routes): Routes {
  return routes.map((route) =>
    route.redirectTo !== undefined
      ? route
      : {
          ...route,
          component: Page,
          loadComponent: undefined,
          children: route.children && routingOnly(route.children),
        },
  );
}

let harness: RouterTestingHarness;
let router: Router;

beforeEach(async () => {
  TestBed.configureTestingModule({
    providers: [provideRouter(routingOnly(routes)), provideLocationMocks()],
  });
  router = TestBed.inject(Router);
  harness = await RouterTestingHarness.create();
});

async function check(from: string, to: string) {
  await harness.navigateByUrl(from);
  expect(router.url, from).toBe(to);
}

it('opens each V1 map and its last playable tile', async () => {
  for (const { id } of mapMetadata) {
    await check('/map/' + id, '/maps/' + id);
    if (id === 'rewards') continue;
    const tile = (await loadMap(id)).tiles.at(-1)!.id;
    await check('/map/' + id + '/' + tile, '/maps/' + id + '/' + tile);
  }
});

it('matches all 13 V1 illustration missions and keeps V2 links stable', async () => {
  const tiles = {
    G3: 'A3',
    G6: 'A6',
    H2: 'B2',
    H5: 'B5',
    H7: 'B7',
    I1: 'C1',
    I4: 'C4',
    I8: 'C8',
    J2: 'D2',
    J5: 'D5',
    J7: 'D7',
    K3: 'E3',
    K6: 'E6',
  };
  for (const [from, to] of Object.entries(tiles)) {
    await check('/map/rewards/' + from, '/maps/rewards/' + to);
  }
  await check('/maps/rewards/A3', '/maps/rewards/A3');
  await check('/map/rewards/G3?search=G3', '/maps/rewards/A3?q=A3');
});

it('preserves Legend missions, repeated parameters and fragments', async () => {
  await check('/map/legend?x=1#story', '/legend?x=1#story');
  for (const [tile, mission] of Object.entries(legacyLegendMissions)) {
    await check('/map/legend/' + tile + '?x=1&x=2#story', '/legend/' + mission + '?x=1&x=2#story');
  }
});

it('translates V1 display flags and searches without transposing the route ID', async () => {
  await harness.navigateByUrl(
    '/map/koholint-island/G6?search=G6&altPositions=true&showPositions=true&hideBlockades=true&hideImages=true#loot',
  );
  expect(router.url.split('?')[0]).toBe('/maps/koholint-island/G6');
  const tree = router.parseUrl(router.url);
  expect(tree.fragment).toBe('loot');
  expect(tree.queryParams).toEqual({
    q: 'F7',
    positions: 'true',
    blockades: 'false',
    hideImages: 'true',
    difficulties: 'true',
    tileNotation: 'row-column',
  });
  await check('/map/adventure?search=Heart%20Container', '/maps/adventure?q=Heart%20Container');
  await check('/map/adventure?search=old&q=new', '/maps/adventure?q=new');
});

it('keeps existing page links and handles invalid links', async () => {
  await check('/home?lang=en#intro', '/?lang=en#intro');
  await check('/materials?q=Link#drops', '/enemies/aeralfos?q=Link#drops');
  await check('/credits', '/credits');
  await check('/my-fairy', '/my-fairy');
  await check('/map/legend/Z9', '/legend');
  await check('/map/rewards/G4?search=Link#loot', '/maps/rewards?q=Link#loot');
  await check('/map/unknown/A1', '/maps');
  await check('/map/constructor/A1', '/maps');
  await check('/unknown/path?x=1#test', '/maps?x=1#test');
});

it('returns to the previous page without revisiting the V1 redirect', async () => {
  await check('/credits', '/credits');
  router.setUpLocationChangeListener();
  await check('/map/adventure/A1', '/maps/adventure/A1');
  const back = firstValueFrom(
    router.events.pipe(filter((event) => event instanceof NavigationEnd)),
  );
  TestBed.inject(Location).back();
  expect((await back).urlAfterRedirects).toBe('/credits');
});
