var totalRegisteredTests = 6;
var executedInThisShard = 0;

function assertShardLimit(assert) {
  executedInThisShard++;
  var shard = window.__grunt_contrib_qunit_shard__;
  if (shard && shard.count > 1) {
    var maxPerShard = Math.ceil(totalRegisteredTests / shard.count);
    assert.ok(
      executedInThisShard <= maxPerShard,
      'shard runs at most ' + maxPerShard + ' tests'
    );
  } else {
    assert.ok(true, 'single-shard execution');
  }
}

QUnit.module('moduleA');

QUnit.test('sync test 1', function(assert) {
  assertShardLimit(assert);
});

QUnit.test('async test 1', function(assert) {
  var done = assert.async();
  var marker = 'shard-' + (window.__grunt_contrib_qunit_shard__ ? window.__grunt_contrib_qunit_shard__.index : 0);
  localStorage.setItem('qunit_shard_test', marker);
  setTimeout(function() {
    assert.strictEqual(localStorage.getItem('qunit_shard_test'), marker, 'isolated localStorage');
    assertShardLimit(assert);
    done();
  }, 50);
});

QUnit.skip('skipped test', function(assert) {
  assert.ok(false, 'should not execute');
});

QUnit.module('moduleB');

QUnit.test('sync test 2', function(assert) {
  assertShardLimit(assert);
});

QUnit.test('async test 2', function(assert) {
  var done = assert.async();
  var marker = 'shard-' + (window.__grunt_contrib_qunit_shard__ ? window.__grunt_contrib_qunit_shard__.index : 0);
  localStorage.setItem('qunit_shard_test', marker);
  setTimeout(function() {
    assert.strictEqual(localStorage.getItem('qunit_shard_test'), marker, 'isolated localStorage');
    assertShardLimit(assert);
    done();
  }, 50);
});

QUnit.todo('todo test', function(assert) {
  assertShardLimit(assert);
  assert.ok(false, 'expected todo failure');
});
