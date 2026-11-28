/*
 * grunt-contrib-qunit
 * https://gruntjs.com/
 *
 * Copyright (c) 2016 "Cowboy" Ben Alman, contributors
 * Licensed under the MIT license.
 */

/* eslint-env browser */
(function() {
  'use strict';

  if (window.self !== window.top) {
    // Ignore iframes. https://github.com/gruntjs/grunt-contrib-qunit/issues/202
    return;
  }

  var shard = self.__grunt_contrib_qunit_shard__;
  if (!shard || shard.count <= 1) {
    return;
  }

  var shardIndex = shard.index;
  var shardCount = shard.count;
  var seen = Object.create(null);
  var nextIndex = 0;

  function shardFilter(testInfo) {
    var id = testInfo.testId;
    if (!(id in seen)) {
      seen[id] = nextIndex++;
    }
    return (seen[id] % shardCount) === shardIndex;
  }

  function installShardConfig(QUnit) {
    if (!('testFilter' in QUnit.config)) {
      self.__grunt_contrib_qunit__('fail.shards', QUnit.version);
      return;
    }

    var userTestFilter = QUnit.config.testFilter;
    function combinedTestFilter(testInfo) {
      if (typeof userTestFilter === 'function' && !userTestFilter(testInfo)) {
        return false;
      }
      return shardFilter(testInfo);
    }

    Object.defineProperty(QUnit.config, 'testFilter', {
      configurable: true,
      enumerable: true,
      get: function() {
        return combinedTestFilter;
      },
      set: function(fn) {
        userTestFilter = fn;
      }
    });

    // Empty shards should not fail individually; the Grunt task checks whether
    // zero tests ran across all shards instead.
    shard.failOnZeroTests = QUnit.config.failOnZeroTests !== false;
    Object.defineProperty(QUnit.config, 'failOnZeroTests', {
      configurable: true,
      enumerable: true,
      get: function() {
        return false;
      },
      set: function(val) {
        shard.failOnZeroTests = !!val;
      }
    });
  }

  var qUnitValue = window.QUnit;
  if (qUnitValue && qUnitValue.version && qUnitValue.config) {
    installShardConfig(qUnitValue);
    return;
  }

  Object.defineProperty(window, 'QUnit', {
    configurable: true,
    enumerable: true,
    get: function() {
      return qUnitValue;
    },
    set: function(val) {
      qUnitValue = val;
      if (val && val.version && val.config) {
        // Restore window.QUnit as a plain data property once QUnit loads.
        Object.defineProperty(window, 'QUnit', {
          value: val,
          writable: true,
          enumerable: true,
          configurable: true
        });
        installShardConfig(val);
      }
    }
  });
}());
