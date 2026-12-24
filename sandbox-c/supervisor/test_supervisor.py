"""Unit tests for the supervisor's pure helpers. Run at image build time and in CI:
    python3 -m unittest discover -s sandbox-c/supervisor
"""

import signal
import unittest

from supervisor import (DRIVER_MAIN, build_driver, compiler_command, defines_main,
                        describe_forbidden, explain_failure, forbidden_definition,
                        includes_outside, normalize_output, outputs_match, scrub_paths)


class OutputComparison(unittest.TestCase):
    def test_ignores_trailing_whitespace_per_line_and_at_the_end(self):
        self.assertTrue(outputs_match('1 2 3   \n4\n\n\n', '1 2 3\n4'))
        self.assertTrue(outputs_match('a\r\nb\r\n', 'a\nb'))

    def test_keeps_leading_and_inner_whitespace(self):
        self.assertFalse(outputs_match(' 1', '1'))
        self.assertFalse(outputs_match('1  2', '1 2'))
        self.assertFalse(outputs_match('a\n\nb', 'a\nb'))

    def test_empty_output(self):
        self.assertTrue(outputs_match('', '\n'))
        self.assertEqual(normalize_output('  \n '), '')


class IncludeCheck(unittest.TestCase):
    BUILD = '/build/w1'

    def test_allows_the_build_folder_and_system_headers(self):
        deps = ('solution.o: solution.c support.h /usr/include/stdio.h \\\n'
                ' /usr/lib/gcc/x86_64-linux-gnu/14/include/stddef.h\n')
        self.assertEqual(includes_outside(deps, self.BUILD), [])

    def test_rejects_files_elsewhere(self):
        deps = 'solution.o: solution.c /etc/passwd ../w0/driver.c /opt/supervisor/supervisor.py\n'
        self.assertEqual(includes_outside(deps, self.BUILD),
                         ['/etc/passwd', '/build/w0/driver.c', '/opt/supervisor/supervisor.py'])

    def test_a_relative_climb_out_of_the_folder_is_caught(self):
        deps = 'solution.o: solution.c ../../proc/1/environ\n'
        self.assertEqual(includes_outside(deps, self.BUILD), ['/proc/1/environ'])

    def test_a_lookalike_prefix_is_not_the_build_folder(self):
        self.assertEqual(includes_outside('x.o: /build/w1x/evil.h\n', self.BUILD),
                         ['/build/w1x/evil.h'])

    def test_escaped_spaces_in_names(self):
        self.assertEqual(includes_outside('x.o: my\\ file.h /etc/my\\ secret\n', self.BUILD),
                         ['/etc/my secret'])


class MainDetection(unittest.TestCase):
    def test_finds_a_defined_main(self):
        self.assertTrue(defines_main('helper T 0 10\nmain T 20 30\n'))

    def test_ignores_other_symbols(self):
        self.assertFalse(defines_main('main_loop T 0 10\nmymain T 0 1\nmain U\n'))


class FailureSentences(unittest.TestCase):
    def test_leaks_in_plain_words(self):
        report = ('==1==ERROR: LeakSanitizer: detected memory leaks\n'
                  'SUMMARY: AddressSanitizer: 24 byte(s) leaked in 1 allocation(s).\n')
        self.assertEqual(explain_failure(report, 0), 'Memory leak: 24 bytes were never freed.')
        report = report.replace('24 byte(s) leaked in 1', '48 byte(s) leaked in 3')
        self.assertEqual(explain_failure(report, 0),
                         'Memory leak: 48 bytes were never freed (in 3 allocations).')

    def test_sanitizer_reports(self):
        cases = {
            'ERROR: AddressSanitizer: heap-use-after-free on address': 'Use after free',
            'ERROR: AddressSanitizer: attempting double-free on': 'Double free',
            'ERROR: AddressSanitizer: heap-buffer-overflow on': 'Out-of-bounds access',
            'ERROR: AddressSanitizer: SEGV on unknown address 0x0': 'Segmentation fault',
            'ERROR: AddressSanitizer: stack-overflow on address': 'Stack overflow',
            'AddressSanitizer: hard rss limit exhausted (128Mb vs 160Mb)': 'Memory limit',
        }
        for stderr, start in cases.items():
            self.assertTrue(explain_failure(stderr, 1).startswith(start), stderr)

    def test_undefined_behaviour(self):
        stderr = ("solution.c:3:5: runtime error: signed integer overflow: 2147483647 + 1 "
                  "cannot be represented in type 'int'\n")
        self.assertEqual(explain_failure(stderr, 1),
                         "Undefined behaviour: signed integer overflow: 2147483647 + 1 cannot be "
                         "represented in type 'int'.")

    def test_signals_and_exit_codes(self):
        self.assertTrue(explain_failure('', -signal.SIGSEGV).startswith('Segmentation fault'))
        self.assertTrue(explain_failure('', -signal.SIGFPE).startswith('Arithmetic error'))
        self.assertEqual(explain_failure('', -signal.SIGXCPU), 'Time limit exceeded.')
        self.assertEqual(explain_failure('', 3), 'The program exited with code 3.')
        self.assertIsNone(explain_failure('', 0))
        self.assertEqual(explain_failure('anything', 0, timed_out=True), 'Time limit exceeded.')

    def test_assertions(self):
        stderr = "driver: solution.c:9: f: Assertion `n > 0' failed.\n"
        self.assertEqual(explain_failure(stderr, -signal.SIGABRT), 'Assertion failed: n > 0.')


class Driver(unittest.TestCase):
    TESTS = [{'name': 'a', 'kind': 'public', 'call': 'printf("%d", f(1));', 'expected': '2'},
             {'name': 'b', 'kind': 'public', 'call': 'printf("%d", f(2));', 'expected': '4'}]

    def test_includes_support_then_the_solution(self):
        src = build_driver('c', self.TESTS, True)
        self.assertLess(src.index('#include "support.h"'), src.index('#include "solution.c"'))
        self.assertNotIn('support.h', build_driver('c', self.TESTS, False))

    def test_one_function_per_test_and_no_expected_output(self):
        src = build_driver('cpp', self.TESTS, False)
        self.assertIn('#include "solution.cpp"', src)
        self.assertIn('printf("%d", f(2));', src)
        self.assertIn('watcode_test_1', src)
        # Expected outputs never go into anything the student's process can read.
        self.assertNotIn("'2'", src)
        self.assertNotIn('expected', src)

    def test_the_tests_unit_has_no_main_and_exports_two_names(self):
        for language in ('c', 'cpp'):
            src = build_driver(language, self.TESTS, False)
            self.assertNotIn('main(', src)
            self.assertNotIn('lsan', src)
            self.assertIn('int watcode_count(void) { return 2; }', src)
            self.assertIn('void watcode_run(int i) {', src)
            self.assertIn('extern "C"', src)

    def test_main_reads_the_secret_only_after_the_test_and_the_leak_check(self):
        run = DRIVER_MAIN.index('watcode_run(i);')
        leaked = DRIVER_MAIN.index('int leaked = WATCODE_LEAKED();')
        read = DRIVER_MAIN.index('read(fd, secret')
        write = DRIVER_MAIN.index('write(1, leaked ? secret + 32 : secret, 32)')
        self.assertLess(run, leaked)
        self.assertLess(leaked, read)
        self.assertLess(read, write)
        self.assertNotIn('solution', DRIVER_MAIN)


class ForbiddenDefinitions(unittest.TestCase):
    LIBC = frozenset({'free', 'malloc', 'write', 'index'})

    def test_allows_ordinary_code(self):
        nm = 'twice T 0 10\nhelper t 20 5\n_Z5totalRKSt6vectorIiSaIiEE T 0 9\ncounter B 0 4\n'
        self.assertIsNone(forbidden_definition(nm, self.LIBC))

    def test_refuses_sanitizer_hooks_and_grader_names(self):
        for name in ('__lsan_is_turned_off', '__asan_default_options',
                     '__lsan_default_suppressions', '__ubsan_default_options',
                     '__sanitizer_print_stack_trace', 'watcode_run'):
            self.assertEqual(forbidden_definition(f'{name} T 0 4\n', self.LIBC), name)

    def test_refuses_operator_new_and_delete(self):
        for name in ('_Znwm', '_Znam', '_ZdlPv', '_ZdlPvm', '_ZdaPv'):
            self.assertEqual(forbidden_definition(f'{name} T 0 4\n', self.LIBC), name)
            self.assertIn('operator new or delete', describe_forbidden(name))

    def test_allows_placement_new_from_the_standard_headers(self):
        self.assertIsNone(forbidden_definition('_ZnwmPv W 0 4\n_ZdlPvS_ W 0 4\n', self.LIBC))

    def test_refuses_c_library_functions_but_not_static_ones(self):
        self.assertEqual(forbidden_definition('free T 0 4\n', self.LIBC), 'free')
        self.assertEqual(forbidden_definition('write W 0 4\n', self.LIBC), 'write')
        self.assertIsNone(forbidden_definition('free t 0 4\n', self.LIBC))
        self.assertIn('C library function', describe_forbidden('index'))

    def test_allowed_names_pass(self):
        nm = 'watcode_run T 0 4\nwatcode_count T 0 4\n'
        self.assertIsNone(forbidden_definition(nm, self.LIBC,
                                               frozenset({'watcode_run', 'watcode_count'})))


class Commands(unittest.TestCase):
    def test_profiles(self):
        checked = compiler_command('c', 'checked')
        self.assertIn('-fsanitize=address,undefined', checked)
        self.assertIn('-std=c99', checked)
        fast = compiler_command('cpp', 'fast')
        self.assertIn('-O2', fast)
        self.assertNotIn('-fsanitize=address,undefined', fast)
        self.assertIn('-std=c++20', fast)

    def test_precompiled_header_only_for_cpp(self):
        self.assertIn('-include', compiler_command('cpp', 'checked'))
        self.assertNotIn('-include', compiler_command('cpp', 'checked', precompiled=False))
        self.assertNotIn('-include', compiler_command('c', 'checked'))

    def test_unknown_values_are_refused(self):
        with self.assertRaises(ValueError):
            compiler_command('rust', 'checked')
        with self.assertRaises(ValueError):
            compiler_command('c', 'turbo')

    def test_scrub_paths(self):
        self.assertEqual(scrub_paths('/build/w12/solution.c:3:1: error', '/build/w12'),
                         'solution.c:3:1: error')


if __name__ == '__main__':
    unittest.main()
