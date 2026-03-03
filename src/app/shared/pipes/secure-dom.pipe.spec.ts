import {SecureDomPipe} from './secure-dom.pipe';
import { TestBed, waitForAsync } from '@angular/core/testing';
import {DomSanitizer} from '@angular/platform-browser';

beforeEach(waitForAsync(() => {
  TestBed.configureTestingModule({
    declarations: [SecureDomPipe],
    providers: [
      SecureDomPipe,
      {
        provide: DomSanitizer, useValue: {
          bypassSecurityTrustResourceUrl() {
          }
        },
      }
    ]
  });
}));

describe('SecureDomPipe', () => {
  it('create an instance', () => {
    const pipe = TestBed.get(SecureDomPipe);
    expect(pipe).toBeTruthy();
  });
});
