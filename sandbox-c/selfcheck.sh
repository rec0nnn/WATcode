#!/bin/sh
# Build-time check: the supervisor must grade a C and a C++ problem correctly in both profiles,
# and the precompiled headers must really be used (-Winvalid-pch turns a mismatch into output).
set -eu
mkdir -p /tmp/selfcheck
for profile in checked fast; do
  printf '%s' '{"nonce":"N","language":"c","profile":"'$profile'","code":"#include \"support.h\"\nint twice(int n) { return 2 * n; }\n","support":"#pragma once\nint twice(int n);\n","tests":[{"name":"a","kind":"public","call":"printf(\"%d\\n\", twice(2));","expected":"4"},{"name":"b","kind":"hidden","call":"printf(\"%d\\n\", twice(5));","expected":"10"}],"limits":{"timeMs":2000,"memoryMb":256,"outputBytes":65536,"compileMs":20000,"totalMs":60000}}' \
    | WATCODE_BUILD_ROOT=/tmp/selfcheck python3 /opt/supervisor/supervisor.py > /tmp/selfcheck.out
  grep -q '"status": "ok"' /tmp/selfcheck.out
  test "$(grep -o '"passed": true' /tmp/selfcheck.out | wc -l)" -eq 2
  printf '%s' '{"nonce":"N","language":"cpp","profile":"'$profile'","code":"#include <vector>\nint total(const std::vector<int> &v) { int s = 0; for (int x : v) s += x; return s; }\n","support":null,"tests":[{"name":"a","kind":"public","call":"std::cout << total({1, 2, 3}) << std::endl;","expected":"6"},{"name":"b","kind":"hidden","call":"std::cout << total({}) << std::endl;","expected":"0"}],"limits":{"timeMs":2000,"memoryMb":256,"outputBytes":65536,"compileMs":20000,"totalMs":60000}}' \
    | WATCODE_BUILD_ROOT=/tmp/selfcheck python3 /opt/supervisor/supervisor.py > /tmp/selfcheck.out
  grep -q '"status": "ok"' /tmp/selfcheck.out
  test "$(grep -o '"passed": true' /tmp/selfcheck.out | wc -l)" -eq 2
done
rm -rf /tmp/selfcheck /tmp/selfcheck.out
echo "supervisor self-check passed"
