#lang racket/base
;; Racket Practice grading harness.
;;
;; This file is TRUSTED code, baked into the sandbox image. It runs once per submission:
;;
;;   1. Load the HtDP teaching languages and the test engine (before reading any student code).
;;   2. Read ONE JSON request from stdin: { nonce, language, code, tests, limits }.
;;      Tests arrive on stdin and are only ever held in memory, so student code can't find them
;;      on disk.
;;   3. Parse the student's program with the teaching-language reader, append the problem's
;;      tests (each with its own source name so results can be told apart), and evaluate the
;;      whole module inside racket/sandbox with time, memory and output limits.
;;   4. Run every check with HtDP's own test engine (same equality, same messages as DrRacket).
;;   5. Print ONE line to stdout: <nonce><json>. The worker ignores any line without the nonce.
;;
;; The container around this process is the real security boundary (no network, read-only
;; filesystem, non-root, cgroup limits). racket/sandbox is a second, language-level layer:
;; it denies file writes and network access, and lets us report limits precisely.

(require racket/sandbox
         racket/port
         racket/list
         racket/string
         racket/pretty
         json
         mzlib/pconvert
         (only-in htdp/bsl/runtime configure)
         lang/private/rewrite-error-message
         test-engine/test-engine)

;; ---------------------------------------------------------------------------------------------
;; Language levels

;; For each level: the module language, and the runtime options its #lang reader passes to
;; htdp/bsl/runtime (copied from htdp-lib's lang/private/teach-module-begin.rkt).
(define LANGUAGES
  (hash "bsl"  (cons 'lang/htdp-beginner
                     '(output-function-instead-of-lambda))
        "bsl+" (cons 'lang/htdp-beginner-abbr
                     '(abbreviate-cons-as-list read-accept-quasiquote
                       output-function-instead-of-lambda))
        "isl"  (cons 'lang/htdp-intermediate
                     '(abbreviate-cons-as-list read-accept-quasiquote use-function-output-syntax
                       output-function-instead-of-lambda))
        "isl+" (cons 'lang/htdp-intermediate-lambda
                     '(abbreviate-cons-as-list read-accept-quasiquote use-function-output-syntax))))

(define CHECK-FORMS
  '(check-expect check-within check-error check-member-of check-range check-satisfied
    check-random))

;; Load every language now, while no student code has been read. The sandbox gets the already
;; loaded modules attached (see sandbox-namespace-specs), so a run only pays for instantiating
;; the student's own module.
(for ([spec (in-hash-values LANGUAGES)])
  (dynamic-require (car spec) #f))

;; ---------------------------------------------------------------------------------------------
;; Output capture

;; Raised when the program prints more than the allowed number of bytes.
(struct exn:output-limit exn:fail ())

;; An output port that keeps at most `limit` bytes. Past the limit it records the overflow and
;; raises, which stops the student's program. If the program somehow keeps printing, the extra
;; bytes are dropped, never stored.
(define (make-capped-output-port limit)
  (define buf (open-output-bytes))
  (define used 0)
  (define overflowed? #f)
  (define port
    (make-output-port
     'student-output
     always-evt
     (lambda (bs start end non-blocking? breakable?)
       (define n (- end start))
       (define room (max 0 (- limit used)))
       (write-bytes bs buf start (+ start (min n room)))
       (set! used (+ used (min n room)))
       (when (> n room)
         (set! overflowed? #t)
         (raise (exn:output-limit "output limit exceeded" (current-continuation-marks))))
       n)
     void))
  (values port
          (lambda () (bytes->string/utf-8 (get-output-bytes buf) (integer->char #xFFFD)))
          (lambda () overflowed?)))

;; ---------------------------------------------------------------------------------------------
;; Reading and rendering

;; Read every top-level form, with the same reader settings as the teaching language's #lang
;; line: in particular decimals such as 0.1 are read as EXACT numbers, as in DrRacket.
(define (read-forms str source options)
  (define in (open-input-string str source))
  (port-count-lines! in)
  (parameterize ([read-decimal-as-inexact #f]
                 [read-accept-dot #f]
                 [read-accept-reader #f]
                 [read-accept-lang #f]
                 [read-accept-quasiquote (and (memq 'read-accept-quasiquote options) #t)])
    (let loop ([acc '()])
      (define form (read-syntax source in))
      (if (eof-object? form) (reverse acc) (loop (cons form acc))))))

(define (check-form? stx)
  (define e (syntax-e stx))
  (and (pair? e) (identifier? (car e)) (memq (syntax-e (car e)) CHECK-FORMS) #t))

;; Render a value the way DrRacket shows it in the teaching languages, e.g. (make-posn 1 2),
;; (list 1 2), 0.1, 'apple. Relies on the print parameters set by htdp's `configure`.
(define (render v)
  (parameterize ([print-as-expression #f]
                 [pretty-print-columns 'infinity])
    (string-trim (with-output-to-string (lambda () (pretty-print (print-convert v)))))))

(define (error-message e)
  (define raw (if (exn? e) (get-rewriten-error-message e) (format "~a" e)))
  ;; Syntax errors embed their own "source:line:col: " prefix and "at:/in:" detail lines;
  ;; keep only the sentence a student needs, and add our own "line N:" prefix below.
  (define msg
    (car (string-split (regexp-replace #rx"^[^ :]+:[0-9]+:[0-9]+: " raw "") "\n  at:")))
  ;; Point at the student's line when Racket tells us where the problem is.
  (define loc
    (and (exn:srclocs? e)
         (for/first ([l ((exn:srclocs-accessor e) e)]
                     #:when (and (eq? (srcloc-source l) 'student) (srcloc-line l)))
           l)))
  (if loc (format "line ~a: ~a" (srcloc-line loc) msg) msg))

;; ---------------------------------------------------------------------------------------------
;; Test results

;; Turn one of the test engine's failure reasons into a result entry.
(define (describe-failure r)
  (cond
    [(unequal? r)
     (hasheq 'expected (render (unequal-expected r)) 'actual (render (unequal-actual r)))]
    [(not-within? r)
     (hasheq 'expected (format "~a (within ~a)" (render (not-within-expected r))
                               (render (not-within-range r)))
             'actual (render (not-within-actual r)))]
    [(unexpected-error? r)
     (hasheq 'error (error-message (unexpected-error-exn r)))]
    [(expected-error? r)
     (hasheq 'expected "an error" 'actual (render (expected-error-value r)))]
    [(incorrect-error? r)
     (hasheq 'expected (format "error ~s" (incorrect-error-expected r))
             'error (error-message (incorrect-error-exn r)))]
    [(not-mem? r)
     (hasheq 'expected (format "one of ~a" (string-join (map render (not-mem-set r)) ", "))
             'actual (render (not-mem-actual r)))]
    [(not-range? r)
     (hasheq 'expected (format "between ~a and ~a" (render (not-range-min r))
                               (render (not-range-max r)))
             'actual (render (not-range-actual r)))]
    [(satisfied-failed? r)
     (hasheq 'expected (format "a value satisfying ~a" (satisfied-failed-name r))
             'actual (render (satisfied-failed-actual r)))]
    [(unsatisfied-error? r)
     (hasheq 'error (error-message (unsatisfied-error-exn r)))]
    [else (hasheq 'error "check failed")]))

(define (same-place? reason stx)
  (define l (fail-reason-srcloc reason))
  (and (equal? (srcloc-source l) (syntax-source stx))
       (equal? (srcloc-position l) (syntax-position stx))))

(define (test-result stx name kind failures)
  (define failure (findf (lambda (r) (same-place? r stx)) failures))
  (define base (hasheq 'name name 'kind kind 'passed (not failure)))
  (if failure
      (for/fold ([h base]) ([(k v) (in-hash (describe-failure failure))]) (hash-set h k v))
      base))

;; ---------------------------------------------------------------------------------------------
;; Running a submission

(define (classify e)
  (cond
    [(exn:output-limit? e) "output_limit"]
    [(and (exn:fail:resource? e) (eq? (exn:fail:resource-resource e) 'memory)) "memory_limit"]
    ;; When the sandbox's overall memory limit is hit, racket/sandbox kills the whole evaluator
    ;; and reports a plain exn:fail rather than exn:fail:resource.
    [(and (exn? e) (regexp-match? #rx"terminated \\(out-of-memory\\)" (exn-message e)))
     "memory_limit"]
    [(exn:fail:resource? e) "timeout"]
    [(or (exn:fail:syntax? e) (exn:fail:read? e)) "compile_error"]
    [else "runtime_error"]))

;; Returns a hash ready to be written as JSON.
(define (run request)
  (define spec (hash-ref LANGUAGES (hash-ref request 'language)))
  (define lang-module (car spec))
  (define options (cdr spec))
  (define limits (hash-ref request 'limits (hasheq)))
  (define time-limit-s (/ (hash-ref limits 'timeMs 5000) 1000.0))
  (define memory-limit-mb (hash-ref limits 'memoryMb 128))
  (define output-limit (hash-ref limits 'outputBytes 65536))

  ;; Install DrRacket-style printing and error messages for this language level.
  (configure options)

  (define-values (out get-output overflowed?) (make-capped-output-port output-limit))
  (define started (current-inexact-milliseconds))
  (define (elapsed-ms) (inexact->exact (round (- (current-inexact-milliseconds) started))))

  (define (finish status #:error [err #f] #:tests [tests '()])
    (define final-status (if (overflowed?) "output_limit" status))
    (define base (hasheq 'status final-status
                         'output (get-output)
                         'outputTruncated (overflowed?)
                         'tests tests
                         'durationMs (elapsed-ms)))
    (if err (hash-set base 'error err) base))

  (with-handlers ([(lambda (_) #t)
                   (lambda (e)
                     (define status (classify e))
                     (finish status
                             #:error (case status
                                       [("timeout") "Time limit exceeded"]
                                       [("memory_limit") "Memory limit exceeded"]
                                       [("output_limit") "Output limit exceeded"]
                                       [else (error-message e)])))])
    (define student-forms (read-forms (hash-ref request 'code) 'student options))
    (define tests (hash-ref request 'tests '()))
    (define test-forms
      (for/list ([t tests] [i (in-naturals)])
        (define forms (read-forms (hash-ref t 'check) (string->symbol (format "test-~a" i)) options))
        (unless (and (= (length forms) 1) (check-form? (first forms)))
          (error 'harness "test ~s must be exactly one check form" (hash-ref t 'name)))
        (first forms)))

    (define evaluator
      (parameterize ([sandbox-output out]
                     [sandbox-error-output out]
                     [sandbox-input #f]
                     [sandbox-eval-limits (list time-limit-s memory-limit-mb)]
                     [sandbox-memory-limit memory-limit-mb]
                     [sandbox-namespace-specs
                      (append (sandbox-namespace-specs)
                              (list lang-module 'test-engine/test-engine 'mzlib/pconvert))]
                     ;; Top-level expressions in the program print their value, as in DrRacket.
                     [current-print (lambda (v)
                                      (unless (void? v)
                                        (write-string (render v))
                                        (newline)))])
        (make-module-evaluator
         (datum->syntax #f `(module student ,lang-module ,@student-forms ,@test-forms)))))

    ;; The module has run; now run all of its checks, within whatever time is left.
    (define remaining (max 0.1 (- time-limit-s (/ (elapsed-ms) 1000.0))))
    (define test-object
      (call-with-limits remaining #f
                        (lambda () (call-in-sandbox-context evaluator run-tests!))))
    (define failures (map failed-check-reason (test-object-failed-checks test-object)))
    (kill-evaluator evaluator)

    (finish "ok"
            #:tests (append
                     (for/list ([stx student-forms] #:when (check-form? stx))
                       (test-result stx (format "Your test on line ~a" (syntax-line stx))
                                    "student" failures))
                     (for/list ([stx test-forms] [t tests])
                       (test-result stx (hash-ref t 'name) (hash-ref t 'kind "hidden") failures))))))

;; ---------------------------------------------------------------------------------------------
;; Entry point

(module+ main
  (define request (read-json (current-input-port)))
  (define nonce (hash-ref request 'nonce))
  (define result
    (with-handlers ([(lambda (_) #t)
                     (lambda (e)
                       (hasheq 'status "internal_error" 'output "" 'outputTruncated #f
                               'tests '() 'durationMs 0
                               'error (format "harness: ~a" (if (exn? e) (exn-message e) e))))])
      (run request)))
  (void (write-string nonce))
  (write-json result)
  (newline)
  (flush-output))
