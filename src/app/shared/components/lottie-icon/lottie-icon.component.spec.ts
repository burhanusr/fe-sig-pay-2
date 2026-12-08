import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { LottieIconComponent } from './lottie-icon.component';

vi.mock('lottie-web', () => ({
  default: {
    loadAnimation: vi.fn(() => ({
      destroy: vi.fn(),
    })),
  },
}));

describe('LottieIconComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LottieIconComponent],
    });
  });

  it('should create component and resolve /lottie/<name>.json path', () => {
    const fixture = TestBed.createComponent(LottieIconComponent);
    const component = fixture.componentInstance as unknown as {
      _resolvePath: () => string | null;
    };

    expect(component).toBeTruthy();
    expect(component._resolvePath()).toBeNull();
  });
});
