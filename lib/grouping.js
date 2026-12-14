/*
 * ALGO PARAMS
 */
var SCORE_THRESHOLD = 0.85;
var OVERLAP_FRACTION = 0.4; // this replaces the upper one (score threshold); this is usually 0.5, but we'd rather be under-sensitive than over-sensitive in some cases


function groupSubtitles(subs, sensitivity) 
{
  var groups = [];
  var totals = [];

  var avg = subs
    .map(function(x) { return (x.heatmap.reduce(function(a,b) { return a+b },0) / x.heatmap.length) || 0 })
    .reduce(function(a,b) { return a+b }, 0) / subs.length;

  var h = avg > 0.5 ? avg : 1-avg,
      l = avg > 0.5 ? 1-avg : avg,
      threshold =  groups.threshold = h + ( sensitivity || OVERLAP_FRACTION )*l;

  subs.forEach(function(sub) {
    var maxScore = 0, bestIndex = -1;
    groups.forEach(function(group, index) {
      var s = compareAverage(totals[index] || group[0].heatmap, group.length, sub.heatmap);
      if (s > maxScore) {
        bestIndex = index;
        maxScore = s;
      }
    });
    if (bestIndex === -1 || maxScore < threshold) {
      groups.push([ sub ]);
    } else {
      var group = groups[bestIndex];
      // Copy only when the group grows, so singleton groups need no extra heatmap.
      if (group.length === 1) totals[bestIndex] = Array.prototype.slice.call(group[0].heatmap);
      addHeatmap(totals[bestIndex], sub.heatmap);
      group.push(sub);
    }
  });
  groups.sort(function(a,b) { return b.length - a.length });
  return groups;
};

function compareAverage(total, count, hmap)
{
  var score = 0, length = Math.min(total.length, hmap.length);
  // Missing bins cannot match, but still count towards the full length.
  for (var i=0; i<length; i++)
    score += Math.round(total[i]/count) == hmap[i];
  return score / Math.max(total.length, hmap.length);
}

function compare(a, b)
{
  var score = 0;
  for (var i=0; i!=a.length; i++) 
    score += a[i] == b[i];
    //score += Math.min(a[i], b[i] || 0);
  return score / Math.max(a.length, b.length);
};

function addHeatmap(total, hmap)
{
  for (var i=0; i!=hmap.length; i++)
    total[i] = (total[i] || 0) + hmap[i];
}

function average(group)
{
  var avg = [];
  group.forEach(function(hmap) {
    addHeatmap(avg, hmap);
  });
  for (var i=0; i!=avg.length; i++)
      avg[i] = Math.round(avg[i]/group.length);
  return avg;
};

module.exports = { 
  group: groupSubtitles,
  compare: compare,
  average: average
};
