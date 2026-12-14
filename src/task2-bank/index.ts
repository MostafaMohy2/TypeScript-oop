import {
  Bank,
  CurrentAccount,
  InsufficientFundsError,
  InvalidAmountError,
  SavingsAccount,
} from "./bank";

function runSafely(operation: () => void): void {
  try {
    operation();
  } catch (error: unknown) {
    if (error instanceof InsufficientFundsError) {
      console.log(`InsufficientFunds: ${error.message}`);
    } else if (error instanceof InvalidAmountError) {
      console.log(`InvalidAmount: ${error.message}`);
    } else if (error instanceof Error) {
      console.log(`Error (${error.name}): ${error.message}`);
    } else {
      console.log("Unknown error:", error);
    }
  }
}

const bank = new Bank();

const sara = new SavingsAccount("Sara", 10_000, "1234", 0.12);
bank.openAccount(sara);
console.log(
  `Opened ${sara.accountNumber} for ${sara.owner} (Savings, ${sara.getBalance().toLocaleString()} EGP)`
);

const omar = new CurrentAccount("Omar", 2_000, "5678", 5_000);
bank.openAccount(omar);
console.log(
  `Opened ${omar.accountNumber} for ${omar.owner} (Current, ${omar.getBalance().toLocaleString()} EGP, overdraft ${omar.overdraftLimit.toLocaleString()})`
);

runSafely(() => {
  bank.transfer(sara.accountNumber, omar.accountNumber, 1_500, "1234");
  console.log(
    `Transfer 1,500 EGP ${sara.accountNumber} -> ${omar.accountNumber}: done`
  );
});

runSafely(() => {
  omar.withdraw(6_000, "5678");
  console.log(
    `${omar.owner} withdrew 6,000 EGP -> balance ${omar.getBalance().toLocaleString()} EGP`
  );
});

runSafely(() => {
  omar.withdraw(4_000, "5678");
});

runSafely(() => {
  const interest = sara.addMonthlyInterest();
  console.log(
    `${sara.owner} monthly interest added: ${interest.toLocaleString()} EGP`
  );
});


runSafely(() => {
  sara.deposit(-500);
});

runSafely(() => {
  sara.withdraw(100, "1234"); 
  sara.withdraw(100, "1234");
  sara.withdraw(100, "1234"); 
});

console.log(
  `Total bank deposits: ${bank.getTotalDeposits().toLocaleString()} EGP`
);
console.log("Sara history:", sara.history);
console.log("Omar history:", omar.history);
