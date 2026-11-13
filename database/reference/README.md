# Local schema reference

`dung_infracore.sql` is an ignored local reference used by
`tests/ita_phase02_fixture.php` to extract the legacy user table structure.
It is not a runtime dependency or a deployment migration. Do not upload it
to the web root or execute the whole reference against a hosting database.

The fixture creates and writes an isolated database; running it requires
the project's database approval and environment checks.
