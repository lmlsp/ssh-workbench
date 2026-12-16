import unittest
from workbench import require_reviewed_session


class SessionReviewContextTests(unittest.TestCase):
    def test_unchanged_context_and_legacy_clients(self):
        context = {'user': 'operator', 'directory': '/sample'}
        require_reviewed_session({}, context)
        require_reviewed_session({'reviewedContext': dict(context)}, context)

    def test_changed_shell_user_or_directory_requires_a_new_review(self):
        expected = {'reviewedContext': {'user': 'operator', 'directory': '/sample'}}
        for context in (None, {'user': 'another', 'directory': '/sample'},
                        {'user': 'operator', 'directory': '/new-sample'}):
            with self.assertRaisesRegex(ValueError, '重新预览'):
                require_reviewed_session(expected, context)

    def test_missing_or_incomplete_review_does_not_fall_back(self):
        context = {'user': 'operator', 'directory': '/sample'}
        for value in (None, [], {}, {'user': 'operator'}, {'directory': '/sample', 'user': ''}):
            with self.assertRaisesRegex(ValueError, '重新预览'):
                require_reviewed_session({'reviewedContext': value}, context)
