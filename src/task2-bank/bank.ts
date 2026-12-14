export class InsufficientFundsError extends Error {
  readonly needed: number;
  readonly available: number;

  constructor(needed: number, available: number, message?: string) {
    super(
      message ??
        `needed ${needed.toLocaleString()}, available ${available.toLocaleString()}`
    );
    this.name = "InsufficientFundsError";
    this.needed = needed;
    this.available = available;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class InvalidAmountError extends Error {
  readonly amount: number;

  constructor(amount: number, message?: string) {
    super(message ?? `Amount must be greater than 0 (received ${amount})`);
    this.name = "InvalidAmountError";
    this.amount = amount;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class BankAccount {
  private static nextAccountNumber = 1001;

  readonly accountNumber: string;
  protected balance: number;
  public owner: string;
  #pin: string;
  private transactions: string[] = [];

  constructor(owner: string, initialBalance: number, pin: string) {
    if (initialBalance < 0) {
      throw new InvalidAmountError(
        initialBalance,
        "Initial balance cannot be negative"
      );
    }

    this.accountNumber = `EG-${BankAccount.nextAccountNumber++}`;
    this.owner = owner;
    this.balance = initialBalance;
    this.#pin = pin;
    this.log(`Opened account with ${initialBalance.toLocaleString()} EGP`);
  }

  verifyPin(pin: string): boolean {
    return this.#pin === pin;
  }

  get history(): readonly string[] {
    return [...this.transactions];
  }

  getBalance(): number {
    return this.balance;
  }

  deposit(amount: number): void {
    if (amount <= 0) {
      throw new InvalidAmountError(amount);
    }
    this.balance += amount;
    this.log(
      `Deposited ${amount.toLocaleString()} EGP -> balance ${this.balance.toLocaleString()} EGP`
    );
  }

  withdraw(amount: number, pin: string): void {
    if (amount <= 0) {
      throw new InvalidAmountError(amount);
    }
    if (!this.verifyPin(pin)) {
      throw new Error("Invalid PIN");
    }
    if (amount > this.balance) {
      throw new InsufficientFundsError(amount, this.balance);
    }
    this.balance -= amount;
    this.log(
      `Withdrew ${amount.toLocaleString()} EGP -> balance ${this.balance.toLocaleString()} EGP`
    );
  }

  protected log(message: string): void {
    this.transactions.push(message);
  }
}

export class SavingsAccount extends BankAccount {
  private static readonly MAX_MONTHLY_WITHDRAWALS = 3;

  readonly interestRate: number;
  private monthlyWithdrawals = 0;

  constructor(
    owner: string,
    initialBalance: number,
    pin: string,
    interestRate: number
  ) {
    super(owner, initialBalance, pin);
    this.interestRate = interestRate;
  }

  addMonthlyInterest(): number {
    const interest = (this.balance * this.interestRate) / 12;
    this.balance += interest;
    this.log(`Monthly interest added: ${interest.toLocaleString()} EGP`);
    return interest;
  }

  override withdraw(amount: number, pin: string): void {
    if (this.monthlyWithdrawals >= SavingsAccount.MAX_MONTHLY_WITHDRAWALS) {
      throw new Error(
        `Monthly withdrawal limit of ${SavingsAccount.MAX_MONTHLY_WITHDRAWALS} reached`
      );
    }
    super.withdraw(amount, pin);
    this.monthlyWithdrawals++;
  }

  resetMonthlyWithdrawals(): void {
    this.monthlyWithdrawals = 0;
  }
}

export class CurrentAccount extends BankAccount {
  readonly overdraftLimit: number;

  constructor(
    owner: string,
    initialBalance: number,
    pin: string,
    overdraftLimit = 5000
  ) {
    super(owner, initialBalance, pin);
    this.overdraftLimit = overdraftLimit;
  }

  override withdraw(amount: number, pin: string): void {
    if (amount <= 0) {
      throw new InvalidAmountError(amount);
    }
    if (!this.verifyPin(pin)) {
      throw new Error("Invalid PIN");
    }
    const available = this.balance + this.overdraftLimit;
    if (amount > available) {
      throw new InsufficientFundsError(amount, available);
    }
    this.balance -= amount;
    this.log(
      `Withdrew ${amount.toLocaleString()} EGP -> balance ${this.balance.toLocaleString()} EGP`
    );
  }
}

export class Bank {
  private accounts = new Map<string, BankAccount>();

  openAccount(account: BankAccount): BankAccount {
    this.accounts.set(account.accountNumber, account);
    return account;
  }

  getAccount(accountNumber: string): BankAccount {
    const account = this.accounts.get(accountNumber);
    if (!account) {
      throw new Error(`Account ${accountNumber} not found`);
    }
    return account;
  }

  transfer(fromNo: string, toNo: string, amount: number, pin: string): void {
    const from = this.getAccount(fromNo);
    const to = this.getAccount(toNo);
    from.withdraw(amount, pin);
    to.deposit(amount);
  }

  getTotalDeposits(): number {
    let total = 0;
    for (const account of this.accounts.values()) {
      total += account.getBalance();
    }
    return total;
  }
}
