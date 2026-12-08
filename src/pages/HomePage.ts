import { Page, Locator, expect } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly originContainer: Locator;
  readonly destinationContainer: Locator;
  readonly dateInput: Locator;
  readonly searchButton: Locator;
  readonly calendar: Locator;
  readonly dropdownOptions: Locator;
  readonly resultDates: Locator;
  readonly noResultsMessage: Locator;
  readonly destinationRequiredMessage: Locator;
  readonly dateRequiredMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.originContainer = page.locator('#select2-PadOrigen-container');
    this.destinationContainer = page.locator('#select2-PadDestino-container');
    this.dateInput = page.locator('#fechaPartida');
    this.searchButton = page.locator('#btnCons');
    this.calendar = page.locator('#cdp-calendar-container .month-wrapper');
    this.dropdownOptions = page.locator('.select2-results__option');
    this.resultDates = page.locator('.fecha');
    this.noResultsMessage = page.getByRole('dialog').getByText(/No encontramos opciones para tu viaje/);
    this.destinationRequiredMessage = page.getByText('Completá el Destino de tu viaje', { exact: true });
    this.dateRequiredMessage = page.getByText('Completá la fecha', { exact: true });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async selectOrigin(origin: string): Promise<void> {
    await this.selectFromDropdown(this.originContainer, 'Ingresá desde dónde viajás', origin);
  }

  async selectDestination(destination: string): Promise<void> {
    await this.selectFromDropdown(this.destinationContainer, 'Ingresá hacia dónde viajás', destination);
  }

  async selectDate(day: number): Promise<string> {
    await this.dateInput.click();
    await expect(this.calendar).toBeVisible();

    let availableDays = this.calendar.locator('.day.toMonth.valid');
    if (!(await availableDays.count())) {
      await this.calendar.locator('.next').first().click();
      availableDays = this.calendar.locator('.day.toMonth.valid');
      await expect(availableDays.first()).toBeVisible();
    }

    let selectedDay = availableDays.filter({ hasText: new RegExp(`^${day}$`) }).first();
    if (!(await selectedDay.count())) {
      selectedDay = availableDays.first();
    }

    const month = (await this.calendar.locator('.month-name .month-element').first().innerText()).slice(0, 3);
    const selectedDayText = (await selectedDay.innerText()).trim();
    await selectedDay.click();

    return `${selectedDayText} ${month}`;
  }

  async clickSearch(): Promise<void> {
    await this.submitSearch();
    await this.page.waitForURL(/pasajes-micro/, { timeout: 20000 });
  }

  async submitSearch(): Promise<void> {
    await this.searchButton.click();
  }

  resultDate(date: string): Locator {
    return this.resultDates.filter({ hasText: new RegExp(`^${date}$`) });
  }

  private async selectFromDropdown(container: Locator, placeholder: string, value: string): Promise<void> {
    const searchField = this.page.locator(`.select2-search__field[placeholder="${placeholder}"]`);
    if (!(await searchField.isVisible())) {
      await container.click();
    }
    await expect(searchField).toBeVisible();
    await searchField.fill(value);
    const option = this.dropdownOptions.filter({ hasText: value }).first();
    await expect(option).toBeVisible();
    await option.click();
  }
}