import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactoComponent } from './contacto.component';

describe('ContactoComponent', () => {
  let component: ContactoComponent;
  let fixture: ComponentFixture<ContactoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContactoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('accepts the classic Google Maps embed URL', () => {
    const resolver = component as unknown as { extraerUrlMapa: (value: string) => string | null };
    expect(resolver.extraerUrlMapa('https://maps.google.com/maps?q=Teya&output=embed'))
      .toContain('output=embed');
  });

  it('rejects third-party URLs in the iframe', () => {
    const resolver = component as unknown as { extraerUrlMapa: (value: string) => string | null };
    expect(resolver.extraerUrlMapa('https://example.com/maps/embed?pb=abc')).toBeNull();
  });
});
