// Made by ui/react.mjs from parts/page-strip.html. Do not edit.
import { PageStrip, PageStripBar, PageStripDelete, PageStripEarlier, PageStripEvery, PageStripFoot, PageStripGo, PageStripGrip, PageStripLater, PageStripLeft, PageStripList, PageStripNone, PageStripNumber, PageStripPage, PageStripPicture, PageStripPlace, PageStripRight, PageStripSaid, PageStripTick, PageStripTile, PageStripTo, PageStripTools, PageStripUndo, PageStripView } from './lib/react/page-strip.js';

export function Example() {
  return (
    <PageStrip data-name={"Page {at}"}>
      <PageStripBar>
        <PageStripSaid
          role="status"
          data-total={"{count} pages"}
          data-total-one={"{count} page"}
          data-ticked={"{count} of {total} ticked"}
          data-moved={"{count} pages are at {at} to {end} now"}
          data-moved-one={"Page {from} is page {at} now"}
          data-left={"{count} pages are turned to the left"}
          data-left-one={"Page {at} is turned to the left"}
          data-right={"{count} pages are turned to the right"}
          data-right-one={"Page {at} is turned to the right"}
          data-deleted={"{count} pages are deleted, {total} are left"}
          data-deleted-one={"Page {from} is deleted, {total} are left"}
          data-undone="The last step is taken back"
          data-back="Nothing has moved"
          data-failed="That did not work. All is as before"
        >1 of 6 ticked</PageStripSaid>
        <PageStripTools role="group" aria-label="For the ticked pages">
          <PageStripEvery aria-pressed="false">All</PageStripEvery>
          <PageStripEarlier data-sign="earlier" aria-label="Move earlier" />
          <PageStripLater data-sign="later" aria-label="Move later" />
          <PageStripLeft data-sign="left" aria-label="Turn to the left" />
          <PageStripRight data-sign="right" aria-label="Turn to the right" />
          <PageStripUndo data-kind="quiet" aria-disabled="true">Undo</PageStripUndo>
          <PageStripDelete data-kind="danger">Delete</PageStripDelete>
          <PageStripTo>
            <label>
              {"To place "}
              <PageStripPlace form="" min="1" inputMode="numeric" />
            </label>
            <PageStripGo>Move</PageStripGo>
          </PageStripTo>
        </PageStripTools>
      </PageStripBar>
      <PageStripList role="list" aria-label="Pages of the report on the roof">
        <PageStripPage data-value="cover">
          <PageStripTile>
            <PageStripTick value="cover" aria-label="Page 1" />
            <PageStripView>
              <PageStripPicture
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Cpath fill='%23d9480f' d='M0 0h210v190H0z'/%3E%3Cpath fill='%23fff' d='M55 170V90l50-40 50 40v80z'/%3E%3Cpath fill='%23161616' d='M92 170v-45h26v45z'/%3E%3Ctext x='24' y='232' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThe roof%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 250h162v5h-162zM24 264h108v5h-108z'/%3E%3C/svg%3E"
                alt=""
                width={210}
                height={297}
                loading="lazy"
              />
            </PageStripView>
            <PageStripFoot>
              <PageStripNumber>1</PageStripNumber>
              <PageStripGrip aria-hidden="true" />
            </PageStripFoot>
          </PageStripTile>
        </PageStripPage>
        <PageStripPage data-value="letter">
          <PageStripTile>
            <PageStripTick value="letter" aria-label="Page 2" />
            <PageStripView>
              <PageStripPicture
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EDear all%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h162v5h-162zM24 136h162v5h-162zM24 150h162v5h-162zM24 164h162v5h-162zM24 178h162v5h-162zM24 192h162v5h-162zM24 206h162v5h-162zM24 220h162v5h-162zM24 234h162v5h-162zM24 248h108v5h-108z'/%3E%3C/svg%3E"
                alt=""
                width={210}
                height={297}
                loading="lazy"
              />
            </PageStripView>
            <PageStripFoot>
              <PageStripNumber>2</PageStripNumber>
              <PageStripGrip aria-hidden="true" />
            </PageStripFoot>
          </PageStripTile>
        </PageStripPage>
        <PageStripPage data-value="plan">
          <PageStripTile>
            <PageStripTick value="plan" aria-label="Page 3" defaultChecked />
            <PageStripView>
              <PageStripPicture
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThe plan%3C/text%3E%3Cpath fill='none' stroke='%23161616' stroke-width='4' d='M26 70h158v120H26zM26 130h90M116 70v120M150 130h34'/%3E%3Cpath fill='%238a8a8a' d='M24 212h162v5h-162zM24 226h162v5h-162zM24 240h162v5h-162zM24 254h108v5h-108z'/%3E%3C/svg%3E"
                alt=""
                width={210}
                height={297}
                loading="lazy"
              />
            </PageStripView>
            <PageStripFoot>
              <PageStripNumber>3</PageStripNumber>
              <PageStripGrip aria-hidden="true" />
            </PageStripFoot>
          </PageStripTile>
        </PageStripPage>
        <PageStripPage data-value="sums">
          <PageStripTile>
            <PageStripTick value="sums" aria-label="Page 4" />
            <PageStripView>
              <PageStripPicture
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThe sums%3C/text%3E%3Cpath fill='%23161616' d='M30 200v-60h24v60zM68 200v-90h24v90zM106 200v-40h24v40zM144 200V80h24v120z'/%3E%3Cpath fill='%23161616' d='M24 200h162v3H24z'/%3E%3Cpath fill='%238a8a8a' d='M24 222h162v5h-162zM24 236h162v5h-162zM24 250h162v5h-162zM24 264h108v5h-108z'/%3E%3C/svg%3E"
                alt=""
                width={210}
                height={297}
                loading="lazy"
              />
            </PageStripView>
            <PageStripFoot>
              <PageStripNumber>4</PageStripNumber>
              <PageStripGrip aria-hidden="true" />
            </PageStripFoot>
          </PageStripTile>
        </PageStripPage>
        <PageStripPage data-value="photo">
          <PageStripTile>
            <PageStripTick value="photo" aria-label="Page 5" />
            <PageStripView>
              <PageStripPicture
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Cpath fill='%237fb3d5' d='M0 0h210v297H0z'/%3E%3Cpath fill='%234b3621' d='M0 190h210v107H0z'/%3E%3Cpath fill='%23b5442a' d='M30 150 105 80l75 70z'/%3E%3Cpath fill='%23f4e7d0' d='M45 150h120v75H45z'/%3E%3C/svg%3E"
                alt=""
                width={210}
                height={297}
                loading="lazy"
              />
            </PageStripView>
            <PageStripFoot>
              <PageStripNumber>5</PageStripNumber>
              <PageStripGrip aria-hidden="true" />
            </PageStripFoot>
          </PageStripTile>
        </PageStripPage>
        <PageStripPage data-value="end">
          <PageStripTile>
            <PageStripTick value="end" aria-label="Page 6" />
            <PageStripView>
              <PageStripPicture
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThank you%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h108v5h-108z'/%3E%3Cpath fill='none' stroke='%23161616' stroke-width='3' d='M30 215c20-50 25 30 45-10s15 25 35 0 20 10 45-8'/%3E%3C/svg%3E"
                alt=""
                width={210}
                height={297}
                loading="lazy"
              />
            </PageStripView>
            <PageStripFoot>
              <PageStripNumber>6</PageStripNumber>
              <PageStripGrip aria-hidden="true" />
            </PageStripFoot>
          </PageStripTile>
        </PageStripPage>
      </PageStripList>
      <PageStripNone tabIndex={-1} hidden>No page is left</PageStripNone>
    </PageStrip>
  );
}
