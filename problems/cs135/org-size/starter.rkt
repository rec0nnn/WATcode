(define-struct emp (name reports))
;; An Emp is a (make-emp Str (listof Emp))
;; reports: the people who report directly to this employee

;; (team-size e) produces the number of people in e's team, e included.
;; team-size: Emp -> Nat
(define (team-size e)
  1)

(check-expect (team-size (make-emp "Ana" empty)) 1)
