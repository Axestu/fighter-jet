<?php
$db = new mysqli("localhost", "root", "", "fighter_jet");
if ($db->connect_error) {
    die("Databaseverbinding mislukt.");
}
$score_search = "SELECT username, score FROM score";
$score = $db->query($score_search);

?>
<div class = "leaderboard">
<?php if ($score && $score->num_rows > 0): ?>
    <table>
    <?php while ($row = $score->fetch_assoc()): ?>
        <tr>
            <th class="username"><?php echo htmlspecialchars($row['username']); ?></th>
        </tr>
        <tr>
            <td class="username"><?php echo htmlspecialchars($row['username']); ?></td>
        </tr>
    <?php endwhile; ?>
    </table>
    <?php else: ?>
    <p>Geen gegevens gevonden.</p>
<?php endif; ?>
</div>
