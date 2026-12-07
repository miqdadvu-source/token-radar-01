// Token Radar's farm plans, as the page derives them: the same derivation main.ts
// writes to board.json (category, chains, TVL and age decide the action, the
// capital, the hold and every cost and time). No protocol name is special-cased.
// Exposed as window.FARM so the page renders the plan and a checker can replay it.
(function () {
  'use strict';

  function chainOf(p) { return p.chains && p.chains.length > 0 ? p.chains[0] : 'its main chain'; }
  function capitalFor(p) {
    if (p.tvl_usd >= 5e9) return 250;
    if (p.tvl_usd >= 1e9) return 150;
    if (p.tvl_usd >= 1e8) return 100;
    return 50;
  }
  function holdDaysFor(age) {
    if (age === null || age === undefined) return 30;
    if (age < 180) return 60;
    if (age < 365) return 45;
    return 30;
  }
  function firstAction(p, capital, chain) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0) return 'Supply $' + capital + ' of USDC to ' + name + ' on ' + chain + ' and leave the position open.';
    if (c.indexOf('dex') >= 0) return 'Provide $' + capital + ' of liquidity to ' + name + "'s deepest pool on " + chain + ' and keep the position open.';
    if (c.indexOf('yield') >= 0 || c.indexOf('leveraged farm') >= 0) return 'Deposit $' + capital + ' of USDC into ' + name + "'s highest-TVL vault on " + chain + ' and keep the shares.';
    if (c.indexOf('basis') >= 0) return 'Deposit $' + capital + ' of USDC into ' + name + "'s basis vault on " + chain + ' and keep the position open.';
    if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0 || c.indexOf('options') >= 0) return 'Deposit $' + capital + ' of USDC as margin on ' + name + ' and open one small hedged trade.';
    if (c.indexOf('prediction') >= 0) return 'Fund $' + capital + ' and place one market position on ' + name + '.';
    if (c.indexOf('curator') >= 0 || c.indexOf('allocator') >= 0) return 'Deposit $' + capital + ' into a ' + name + ' vault on ' + chain + ' and keep the shares.';
    if (c.indexOf('stable') >= 0) return 'Mint or deposit $' + capital + ' of the stable asset through ' + name + ' on ' + chain + '.';
    if (c.indexOf('rwa') >= 0) return 'Mint $' + capital + ' of ' + name + "'s yield-bearing asset on " + chain + ' and hold it.';
    if (c.indexOf('insurance') >= 0) return 'Buy $' + capital + ' of cover from ' + name + ' on ' + chain + ' and keep the policy active.';
    if (c.indexOf('restak') >= 0 || c.indexOf('staking') >= 0) return "Stake $" + capital + " of the chain's staking asset through " + name + ' and keep the receipt token.';
    if (c.indexOf('chain') >= 0) return 'Bridge $' + capital + ' of USDC to ' + chain + " and use it in the chain's flagship app through " + name + '.';
    if (c.indexOf('payment') >= 0) return 'Route one payment of $' + capital + ' through ' + name + ' on ' + chain + '.';
    if (c.indexOf('governance') >= 0) return 'Lock $' + capital + ' of voting power with ' + name + ' on ' + chain + ' and keep it delegated.';
    if (c.indexOf('index') >= 0) return 'Buy $' + capital + ' of ' + name + "'s index token on " + chain + ' and hold it.';
    if (c.indexOf('privacy') >= 0) return 'Deposit $' + capital + ' of USDC into ' + name + "'s privacy pool on " + chain + '.';
    return 'Deposit $' + capital + ' of USDC into ' + name + ' on ' + chain + ' and keep the position open.';
  }
  function secondAction(p, capital, chain) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0) return "Borrow a quarter of what you supplied, in the protocol's stable asset, and repay it within a week.";
    if (c.indexOf('dex') >= 0) return 'Stake the liquidity receipt in ' + name + "'s gauge or voting escrow, if it has one, and vote once.";
    if (c.indexOf('yield') >= 0 || c.indexOf('leveraged farm') >= 0) return "Claim the vault's yield once and deposit it straight back into the same vault.";
    if (c.indexOf('basis') >= 0) return 'Top the vault up with another $' + Math.max(25, Math.round(capital / 2)) + ' after one funding cycle closes.';
    if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0 || c.indexOf('options') >= 0) return 'Close the hedge and open a second one in the opposite direction, same size.';
    if (c.indexOf('prediction') >= 0) return 'Settle the first position and place a second one on a different market.';
    if (c.indexOf('curator') >= 0 || c.indexOf('allocator') >= 0) return 'Deposit a second time, a week after the first, so the vault sees a recurring depositor.';
    if (c.indexOf('stable') >= 0) return 'Redeem a tenth of the stable asset and mint it again, to show a round trip.';
    if (c.indexOf('rwa') >= 0) return 'Buy a second tranche after the first yield distribution lands.';
    if (c.indexOf('insurance') >= 0) return "Check the policy's terms once and renew it before it lapses.";
    if (c.indexOf('restak') >= 0 || c.indexOf('staking') >= 0) return 'Restake the receipt token once, so the position compounds.';
    if (c.indexOf('chain') >= 0) return 'Make one more transaction a week later on the same chain through ' + name + '.';
    if (c.indexOf('payment') >= 0) return 'Set the payment to repeat monthly through ' + name + '.';
    if (c.indexOf('governance') >= 0) return 'Vote on one live proposal with the locked power.';
    if (c.indexOf('index') >= 0) return 'Add a second purchase after the index rebalances.';
    if (c.indexOf('privacy') >= 0) return 'Withdraw a small part of the deposit to prove you control the position.';
    return 'Make a second deposit of $' + Math.max(25, Math.round(capital / 2)) + ' a week after the first.';
  }
  function stepText(step) {
    var s = step.text + ' Cost: ' + step.cost + '. Time: ' + step.time + '.';
    if (s.length > 600) s = s.slice(0, 596) + '...';
    if (s.length < 20) s = s + " Hold the position and check the protocol's own page.";
    return s;
  }
  function farmSteps(p) {
    var chain = chainOf(p);
    var capital = capitalFor(p);
    var hold = holdDaysFor(p.age_days);
    return [
      { text: 'Use a fresh wallet that holds only the funds you plan to farm, and keep its seed phrase offline.', cost: 'under $3 of gas for the first transaction', time: '5 minutes' },
      { text: firstAction(p, capital, chain), cost: '$' + capital + ' of capital and about $' + (capital >= 150 ? 8 : 4) + ' of gas', time: '15 minutes to set up' },
      { text: secondAction(p, capital, chain), cost: 'about $' + (capital >= 150 ? 6 : 3) + ' of gas', time: '15 minutes' },
      { text: 'Make one qualifying action each week, such as a deposit, a borrow, a swap or a vote.', cost: 'about $2 of gas a week', time: '10 minutes a week' },
      { text: 'Hold the position for at least ' + hold + ' days so the activity is counted in more than one snapshot.', cost: 'the $' + capital + ' stays in the position', time: hold + ' days' },
      { text: "Before you withdraw, open the protocol's own points or rewards page and claim only from the link it publishes, then write the wallet, the dates and every transaction in a farm log.", cost: 'no fee to check, and never pay to claim', time: '15 minutes' }
    ].map(stepText);
  }

  window.FARM = { farmSteps: farmSteps, stepText: stepText, capitalFor: capitalFor, holdDaysFor: holdDaysFor };
})();
