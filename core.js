// Increase Gap, First Check — local logic only. No network, storage, or upload.
// Only the material share of unit cost rises by the input increase.
// newCost = cost * (1 + materialShare * inputIncrease)
// newPrice = price * (1 + plannedIncrease)
// Hold-dollar price = newCost + current margin dollars.
// Hold-percent price = newCost / (1 - current margin percent).
(function (root) {
  function num(v) { if (typeof v === 'string' && v.trim() === '') return null; var n = Number(v); return isFinite(n) ? n : null; }
  function evaluate(input) {
    input = input || {};
    var price = num(input.price), cost = num(input.unitCost), share = num(input.materialSharePct),
        inc = num(input.inputIncreasePct), planned = num(input.plannedIncreasePct), units = num(input.annualUnits);
    if (price === null || cost === null || share === null || inc === null || planned === null || units === null ||
        price <= 0 || cost <= 0 || cost >= price || share < 0 || share > 100 || inc < 0 || planned < 0 || units <= 0 || Math.floor(units) !== units) {
      return { verdict: 'INCOMPLETE', headline: 'Enter a price above 0, a unit cost above 0 and below the price, a material share between 0 and 100 percent, increases of 0 or more, and a whole number of annual units above 0.' };
    }
    var curMargin = price - cost;
    var curPct = curMargin / price * 100;
    var newCost = cost * (1 + (share / 100) * (inc / 100));
    var newPrice = price * (1 + planned / 100);
    var newMargin = newPrice - newCost;
    var newPct = newMargin / newPrice * 100;
    var gapPoints = curPct - newPct;
    var atRisk = Math.max(0, (curMargin - newMargin)) * units;
    var holdDollarPrice = newCost + curMargin;
    var holdDollarPct = (holdDollarPrice / price - 1) * 100;
    var holdPctPrice = newCost / (1 - curPct / 100);
    var holdPctPct = (holdPctPrice / price - 1) * 100;
    var verdict, headline;
    if (newMargin < 0) { verdict = 'UNDERWATER'; headline = 'On these numbers the planned price leaves a negative unit margin. The increase conversation cannot wait for the annual review.'; }
    else if (gapPoints > 0.05) { verdict = 'GAP OPEN'; headline = 'The planned price increase does not cover the input increase on the material share. Margin shrinks in both dollars and percent unless the price, the cost, or the mix changes.'; }
    else { verdict = 'MARGIN HOLDS'; headline = 'On these numbers the planned price increase covers the input increase on the material share. It does not protect against increases on the rest of the cost, freight, or labour, which this check does not model.'; }
    function r2(n) { return Math.round(n * 100) / 100; }
    return { verdict: verdict, headline: headline, curMargin: r2(curMargin), curPct: r2(curPct), newCost: r2(newCost), newPrice: r2(newPrice), newMargin: r2(newMargin), newPct: r2(newPct), gapPoints: r2(gapPoints), atRisk: Math.round(atRisk * 100) / 100, holdDollarPrice: r2(holdDollarPrice), holdDollarPct: r2(holdDollarPct), holdPctPrice: r2(holdPctPrice), holdPctPct: r2(holdPctPct) };
  }
  var api = { evaluate: evaluate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.IncreaseGapFirstCheck = api;
})(typeof window !== 'undefined' ? window : globalThis);
