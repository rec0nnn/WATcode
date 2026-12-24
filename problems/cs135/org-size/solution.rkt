(define-struct emp (name reports))
;; An Emp is a (make-emp Str (listof Emp))
;; reports: the people who report directly to this employee

;; team-size: Emp -> Nat
(define (team-size e)
  (+ 1 (teams-size (emp-reports e))))

;; (teams-size loe) produces the total number of people in the teams of loe.
;; teams-size: (listof Emp) -> Nat
(define (teams-size loe)
  (cond [(empty? loe) 0]
        [else (+ (team-size (first loe)) (teams-size (rest loe)))]))

(check-expect (team-size (make-emp "Ana" empty)) 1)
