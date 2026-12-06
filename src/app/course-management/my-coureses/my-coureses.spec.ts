import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyCoureses } from './my-coureses';

describe('MyCoureses', () => {
  let component: MyCoureses;
  let fixture: ComponentFixture<MyCoureses>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyCoureses],
    }).compileComponents();

    fixture = TestBed.createComponent(MyCoureses);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
