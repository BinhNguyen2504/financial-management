/** Original copy. Keep each translation within 35 whitespace-separated words.
 * Half of it is about money, habits and goals, often with one small thing to do.
 * Append within a topic, so the id of a note never changes. */
const collections = {
  money: [
    [
      "Tiền bạc rõ ràng hơn, những lựa chọn cũng dễ gọi tên hơn.",
      "When money becomes clearer, choices become easier to name.",
    ],
    [
      "Kế hoạch tốt cần chừa chỗ cho cuộc sống thật.",
      "A good plan leaves room for real life.",
    ],
    [
      "Ghi lại một khoản chi là thêm một mảnh ghép để hiểu mình.",
      "Recording an expense adds another piece to understanding yourself.",
    ],
    [
      "Chi cho điều có ý nghĩa cũng xứng đáng có chỗ trong kế hoạch.",
      "Spending on what matters deserves a place in your plan.",
    ],
    [
      "Nhìn lại tiền bạc bằng sự tò mò sẽ dễ thở hơn bằng lời trách móc.",
      "Looking at money with curiosity can feel lighter than looking with blame.",
    ],
    [
      "Điều bạn giữ lại có thể là tiền, thời gian hoặc sự an tâm.",
      "What you preserve may be money, time, or peace of mind.",
    ],
    [
      "Biết mình có bao nhiêu là một điểm tựa cho lựa chọn tiếp theo.",
      "Knowing what you have gives your next choice somewhere to stand.",
    ],
    [
      "Đừng để những con số lấy mất sự dịu dàng bạn dành cho mình.",
      "Do not let the numbers take away your kindness toward yourself.",
    ],
    [
      "Khoản dự phòng là một cách dành sẵn sự quan tâm.",
      "A reserve is one way to set some care aside.",
    ],
    [
      "Mỗi người có một vạch xuất phát; kế hoạch của bạn có thể bắt đầu từ đây.",
      "Everyone starts somewhere; your plan can begin right here.",
    ],
    [
      "Tiết kiệm vừa sức để hôm nay và ngày mai đều có chỗ.",
      "Save at a manageable pace, leaving room for today and tomorrow.",
    ],
    [
      "Số tiền không quyết định giá trị của một ngày bạn đã sống.",
      "Money does not determine the value of a day you have lived.",
    ],
    [
      "Hiểu một khoản phí nhỏ cũng là hiểu thêm một phần dòng tiền.",
      "Understanding a small fee brings one more part of your money into focus.",
    ],
    [
      "Mục tiêu tài chính nên mang tên điều bạn thực sự quan tâm.",
      "Let your financial goals name what you truly care about.",
    ],
    [
      "Trước khi chọn nhanh, hãy dành thời gian hiểu điều mình đang chọn.",
      "Before choosing quickly, take time to understand the choice.",
    ],
    [
      "Những khoản nhỏ cũng đáng được ghi nhận, theo nhịp phù hợp với bạn.",
      "Small amounts deserve attention, at a pace that works for you.",
    ],
    [
      "Tài chính là một phần cuộc sống; hãy dành chỗ cho những phần còn lại.",
      "Finances are part of life; leave room for the rest.",
    ],
    [
      "Trước khi mua, thử để món đồ trong giỏ một đêm.",
      "Before you buy, try leaving it in the cart overnight.",
    ],
    [
      "Ghi khoản chi ngay lúc trả tiền; lát nữa dễ quên lắm.",
      "Note the expense as you pay; it is easy to forget later.",
    ],
    [
      "Lương vừa về, chia vào hũ trước rồi hãy tiêu.",
      "When your pay arrives, fill the jars before you spend.",
    ],
    [
      "Chọn một khoản đăng ký ít dùng và xem còn cần nó không.",
      "Pick a subscription you rarely use and ask whether you still need it.",
    ],
    [
      "Đi chợ với danh sách trong tay, lòng sẽ đỡ phân vân.",
      "Shop with a list in hand, and there is less to waver over.",
    ],
    [
      "Hôm nay thử nấu một bữa ở nhà, món nào đơn giản thôi.",
      "Try cooking one meal at home today; keep it simple.",
    ],
    [
      "Khoản nào lặp lại mỗi tháng, cho nó một chiếc hũ riêng.",
      "If a cost comes back every month, give it a jar of its own.",
    ],
    [
      "Tháng này lỡ tay cũng không sao; phía trước còn những ngày để cân lại.",
      "If you overspent this month, that is all right; there are days ahead to rebalance.",
    ],
    [
      "Để dành mười nghìn hôm nay vẫn hơn đợi đến lúc dư dả.",
      "Setting aside a little today beats waiting until there is plenty.",
    ],
    [
      "Mua rẻ mà không dùng thì vẫn là tốn.",
      "A bargain you never use still costs you.",
    ],
    [
      "Thử quy giá món đồ ra số giờ làm việc, câu trả lời thường rõ hơn.",
      "Try counting a price in hours of work; the answer is often clearer.",
    ],
    [
      "Tiền lẻ gom lại cũng thành một việc có tên.",
      "Loose change, gathered, can become something with a name.",
    ],
    [
      "Khoản chi lớn nên được kể với người thân trước khi quyết.",
      "Talk a big purchase through with someone close before you decide.",
    ],
    [
      "Xe hỏng, răng đau: quỹ dự phòng sinh ra cho những ngày như thế.",
      "A broken bike, a sore tooth: a safety fund exists for days like that.",
    ],
    [
      "Sổ chi tiêu không cần đẹp, chỉ cần thật.",
      "Your spending records need not be pretty, only true.",
    ],
    [
      "Khi muốn mua cho khuây khỏa, đi bộ mười phút trước đã.",
      "When you want to shop to feel better, take a ten-minute walk first.",
    ],
    [
      "Thu nhập tăng là dịp tốt để phần để dành cũng tăng theo một chút.",
      "When income grows, it is a good moment to let savings grow a little too.",
    ],
    [
      "Đặt ngày trả hóa đơn vào lịch để đầu óc khỏi phải nhớ.",
      "Put the bill's due date in your calendar so your mind need not carry it.",
    ],
    [
      "Quà tặng quý ở sự để tâm, không ở hóa đơn.",
      "A gift is precious for its thought, not its receipt.",
    ],
    [
      "Khoản nợ cũng cần được nhìn thẳng; viết ra là bước đầu tiên.",
      "Debt needs a direct look too; writing it down is the first step.",
    ],
    [
      "Ba khoản chi lớn nhất tháng này là gì? Chỉ cần nhìn, chưa cần sửa.",
      "What were your three biggest expenses this month? Just look; nothing to fix yet.",
    ],
    [
      "Cuối tháng còn dư, chuyển một phần sang hũ để dành.",
      "If something is left at month's end, move part of it to a savings jar.",
    ],
    [
      "Hũ nào hay thiếu, tháng sau đặt mức rộng hơn một chút.",
      "If a jar keeps running short, give it a little more room next month.",
    ],
    [
      "Giảm giá chỉ giúp tiết kiệm khi món đó đã nằm trong dự định.",
      "A discount only saves money on something you already planned to buy.",
    ],
    [
      "Ly cà phê khiến bạn vui không phải là lỗi của kế hoạch.",
      "A coffee that makes you happy is not a flaw in the plan.",
    ],
    [
      "Hỏi giá trước khi gật đầu là chuyện bình thường.",
      "Asking about the price before you say yes is perfectly normal.",
    ],
    [
      "Đừng bỏ tiền vào điều mình chưa giải thích được cho người khác.",
      "Do not put money into something you cannot yet explain to someone else.",
    ],
    [
      "Để dành cho chuyến đi xa? Gọi hũ ấy bằng tên nơi muốn đến.",
      "Saving for a trip? Name the jar after the place you want to see.",
    ],
    [
      "So với chính mình tháng trước là đủ, không cần so với ai khác.",
      "Comparing with yourself last month is enough; no need for anyone else.",
    ],
    [
      "Kiểm tra số dư lúc thong thả dễ hơn lúc cần gấp.",
      "Checking your balance is easier in a calm moment than in a rush.",
    ],
    [
      "Dạy trẻ về tiền có thể bắt đầu từ ba chiếc hũ nhỏ.",
      "Teaching a child about money can begin with three small jars.",
    ],
    [
      "Đồ đạc được giữ gìn cẩn thận cũng là tiền được để dành.",
      "Things kept in good care are money saved, too.",
    ],
    [
      "Món đắt nhất đôi khi là món phải mua lại lần thứ hai.",
      "The dearest item is sometimes the one you have to buy twice.",
    ],
  ],
  habits: [
    [
      "Làm ít hơn một chút để có thể làm đều hơn.",
      "Do a little less so you can keep showing up.",
    ],
    [
      "Bắt đầu bằng phiên bản dễ nhất mà bạn có thể làm hôm nay.",
      "Begin with the easiest version you can manage today.",
    ],
    [
      "Sự đều đặn có thể mang dáng vẻ rất bình thường.",
      "Consistency can look wonderfully ordinary.",
    ],
    [
      "Một lần bỏ lỡ không cần trở thành một lời từ bỏ.",
      "Missing once does not have to mean giving up.",
    ],
    [
      "Đánh dấu một việc đã xong, rồi cho mình chút thời gian.",
      "Mark one task complete, then give yourself a moment.",
    ],
    [
      "Thói quen bền là thói quen có chỗ cho những ngày mệt.",
      "A lasting habit has room for tired days.",
    ],
    [
      "Chuẩn bị một chút tối nay để sáng mai nhẹ hơn.",
      "Prepare a little tonight for a lighter morning.",
    ],
    [
      "Viết xuống điều cần nhớ để tâm trí được rảnh tay.",
      "Write down what matters so your mind has less to carry.",
    ],
    [
      "Thử lại vào ngày mai cũng cần sự can đảm.",
      "Trying again tomorrow takes courage, too.",
    ],
    [
      "Chậm một nhịp để chọn đúng việc cũng là tiến bộ.",
      "Slowing down to choose the right task is progress, too.",
    ],
    [
      "Hai phút cuối ngày là đủ để ghi lại hôm nay đã tiêu gì.",
      "Two minutes at day's end are enough to note what you spent.",
    ],
    [
      "Chọn một giờ cố định trong tuần để ngồi với sổ chi tiêu.",
      "Pick a fixed hour each week to sit with your spending.",
    ],
    [
      "Ghi chép ngay sau ly cà phê sáng, việc này sẽ dễ nhớ hơn.",
      "Do your notes right after morning coffee; they will be easier to remember.",
    ],
    [
      "Quên ghi vài hôm thì ghi tiếp từ hôm nay.",
      "Missed a few days of notes? Carry on from today.",
    ],
    [
      "Để dành vào ngày nhận lương, đừng đợi phần còn thừa.",
      "Save on payday; do not wait for leftovers.",
    ],
    [
      "Dọn ví, bỏ hóa đơn cũ: năm phút mà nhẹ hẳn.",
      "Clear old receipts from your wallet: five minutes, and it feels lighter.",
    ],
    [
      "Việc khó làm trước bữa trưa, buổi chiều sẽ dễ chịu hơn.",
      "Do the hard thing before lunch, and the afternoon will be kinder.",
    ],
    [
      "Thói quen cũ đổi chậm thôi, mỗi tuần một chi tiết.",
      "Change an old habit slowly, one detail a week.",
    ],
    [
      "Mang theo bình nước: vừa khỏe, vừa bớt một khoản lặt vặt.",
      "Carry a water bottle: good for you, and one small cost less.",
    ],
    [
      "Tắt thông báo mua sắm một tuần, xem mình có nhớ chúng không.",
      "Mute shopping notifications for a week and see whether you miss them.",
    ],
    [
      "Cuối tuần nhìn lại: khoản nào đáng, khoản nào không?",
      "At the weekend, look back: which expenses were worth it, and which were not?",
    ],
    [
      "Làm đều hai ngày liền đã là một khởi đầu.",
      "Two days in a row is already a beginning.",
    ],
    [
      "Đặt sổ ở chỗ dễ thấy, tay sẽ tự tìm đến.",
      "Keep the notebook in plain sight, and your hand will find it.",
    ],
    [
      "Ghi cả những khoản nhỏ, chúng hay đi theo nhóm.",
      "Write down the small ones too; they tend to travel in groups.",
    ],
    [
      "Thấy ngại thì làm một phút thôi, rồi quyết tiếp.",
      "Feeling reluctant? Do it for one minute, then decide.",
    ],
  ],
  goals: [
    [
      "Đặt tên cho điều mong muốn để biết mình đang hướng về đâu.",
      "Name what you want so you know where you are heading.",
    ],
    [
      "Mục tiêu gần nhất có thể chỉ là làm rõ bước tiếp theo.",
      "Your nearest goal may simply be to clarify the next step.",
    ],
    [
      "Đừng quên hỏi liệu đích đến này còn là điều mình muốn.",
      "Remember to ask whether this destination is still what you want.",
    ],
    [
      "Chia nhỏ một việc khó để tìm thấy cánh cửa đầu tiên.",
      "Break a difficult task into pieces to find the first doorway.",
    ],
    [
      "Hành trình của bạn có thể có những dấu mốc do chính bạn chọn.",
      "Your journey can have milestones of your own choosing.",
    ],
    [
      "Khi chưa rõ cả hành trình, hãy bắt đầu bằng việc tìm một điểm tựa.",
      "When the whole journey is unclear, begin by finding somewhere to stand.",
    ],
    [
      "Thay đổi hướng đi cũng có thể là một lựa chọn sáng suốt.",
      "Changing direction can be a thoughtful choice.",
    ],
    [
      "Có những đích đến đáng để đi bằng nhịp chậm hơn.",
      "Some destinations are worth reaching at a slower pace.",
    ],
    [
      "Đừng bỏ quên cuộc sống đang diễn ra trên đường đến mục tiêu.",
      "Remember the life happening along the way to your goal.",
    ],
    [
      "Khi mọi thứ quá lớn, hãy tìm phần vừa trong tay mình.",
      "When everything feels too big, find the part that fits in your hands.",
    ],
    [
      "Điều quan trọng xứng đáng có một cuộc hẹn trong lịch của bạn.",
      "What matters deserves an appointment in your calendar.",
    ],
    [
      "Đích đến có thể đổi; điều bạn học được vẫn đi cùng bạn.",
      "The destination may change; what you learn travels with you.",
    ],
    [
      "Hãy xây một tương lai mà bạn cũng muốn sống trong lúc tạo dựng.",
      "Build a future whose making you also want to live through.",
    ],
    [
      "Chia số tiền cần có cho số tháng còn lại, mục tiêu sẽ bớt đáng sợ.",
      "Divide the amount you need by the months left, and the goal becomes less daunting.",
    ],
    [
      "Góp mỗi tháng một ít dễ hơn góp thật nhiều vào phút chót.",
      "A little every month is easier than a lot at the last minute.",
    ],
    [
      "Viết lý do bên cạnh mục tiêu; ngày nản lòng sẽ cần đến nó.",
      "Write the reason beside the goal; you will want it on a discouraging day.",
    ],
    [
      "Hai mục tiêu làm đến nơi vẫn hơn năm mục tiêu bỏ dở.",
      "Two goals carried through beat five left half done.",
    ],
    [
      "Được nửa đường rồi thì dừng lại, vui một chút đã.",
      "Halfway there? Stop and enjoy it for a moment.",
    ],
    [
      "Ngày hạn có thể dời; điều mình muốn vẫn còn đó.",
      "A deadline can move; what you want is still there.",
    ],
    [
      "Kể mục tiêu cho người mình tin, họ sẽ nhớ giúp.",
      "Tell someone you trust about your goal; they will help you remember it.",
    ],
    [
      "Đoạn đầu thường khó nhất; qua được rồi, nhịp sẽ quen dần.",
      "The first stretch is often the hardest; past it, the rhythm grows familiar.",
    ],
    [
      "Dán hình nơi muốn đến ở chỗ hay nhìn thấy.",
      "Put a picture of where you want to go somewhere you often look.",
    ],
    [
      "Tháng này chưa góp được thì ghi chú lại, tháng sau tính tiếp.",
      "If you cannot contribute this month, make a note and plan again next month.",
    ],
    [
      "Muốn đi xa thì bớt hành lý: việc nào có thể để lại?",
      "To travel far, pack light: what can you leave behind?",
    ],
    [
      "Có quỹ an toàn rồi, mục tiêu nào cũng đỡ chông chênh.",
      "With a safety fund in place, every other goal stands steadier.",
    ],
  ],
  calm: [
    [
      "Bạn không cần giải quyết cả ngày mai trong hôm nay.",
      "You do not have to solve all of tomorrow today.",
    ],
    [
      "Một khoảng lặng cũng có thể là nơi bắt đầu.",
      "A quiet moment can be a place to begin.",
    ],
    [
      "Đặt xuống một điều chưa cần mang theo.",
      "Set down something you do not need to carry yet.",
    ],
    [
      "Có những ngày, bình yên là làm vừa đủ.",
      "Some days, peace means doing enough.",
    ],
    [
      "Hít thở chậm, rồi chọn việc nhỏ tiếp theo.",
      "Breathe slowly, then choose the next small thing.",
    ],
    [
      "Không phải khoảng trống nào cũng cần được lấp đầy.",
      "Not every empty space needs to be filled.",
    ],
    [
      "Tâm trí cũng cần một chỗ ngồi nghỉ.",
      "Your mind needs somewhere to rest, too.",
    ],
    [
      "Giữa nhiều điều phải làm, hãy giữ một điều khiến bạn thấy an yên.",
      "Among all the things to do, keep one that brings you peace.",
    ],
    [
      "Tạm dừng không làm mất đi những bước bạn đã đi.",
      "A pause does not erase the steps you have taken.",
    ],
    [
      "Đôi khi, câu trả lời đến sau một giấc ngủ ngon.",
      "Sometimes an answer arrives after a good night's sleep.",
    ],
    [
      "Hãy để sự rõ ràng đến từng chút, như ánh sáng qua cửa sổ.",
      "Let clarity arrive gradually, like light through a window.",
    ],
    [
      "Bạn có thể giữ lòng dịu dàng ngay cả khi kế hoạch đổi thay.",
      "You can stay gentle with yourself when plans change.",
    ],
    [
      "Bình yên có thể bắt đầu bằng việc bớt so sánh.",
      "Peace can begin with a little less comparison.",
    ],
    [
      "Chừa một khoảng thở giữa điều đã xong và điều sắp tới.",
      "Leave a little breathing room between what is done and what comes next.",
    ],
    [
      "Mưa rồi sẽ ngớt; lúc này, hãy tìm một mái hiên.",
      "The rain will ease; for now, find somewhere sheltered.",
    ],
    [
      "Không cần biến mọi khoảnh khắc thành một cuộc đua.",
      "Not every moment needs to become a race.",
    ],
    [
      "Bạn không cần hoàn hảo để được nghỉ ngơi.",
      "You do not need to be perfect to deserve rest.",
    ],
    [
      "Đủ yên để nghe mình cũng là một điều quý.",
      "Enough quiet to hear yourself is something precious.",
    ],
    [
      "Hãy trở về với điều đang ở ngay trước mắt.",
      "Come back to what is right in front of you.",
    ],
    [
      "Gấp lại những lo xa khi đã đến giờ nghỉ.",
      "Fold away distant worries when it is time to rest.",
    ],
  ],
  patience: [
    [
      "Có những hạt giống cần thêm một mùa mới thấy mầm xanh.",
      "Some seeds need another season before their first green shoot.",
    ],
    [
      "Chưa nhìn thấy kết quả không có nghĩa mọi công sức đều vô ích.",
      "Not seeing results yet does not make all your effort meaningless.",
    ],
    [
      "Thời gian nghỉ có thể là một phần của hành trình dài.",
      "Time to rest can be part of a long journey.",
    ],
    [
      "Hãy để việc mới có thời gian trở thành điều quen thuộc.",
      "Give something new time to become familiar.",
    ],
    [
      "Một con đường quanh co vẫn có thể dẫn đến nơi đáng đến.",
      "A winding path can still lead somewhere worthwhile.",
    ],
    [
      "Đừng vội đánh giá cả hành trình từ một đoạn đường khó.",
      "Do not judge a whole journey by one difficult stretch.",
    ],
    [
      "Có ngày tiến lên, có ngày học cách đứng vững.",
      "Some days are for moving forward; others are for finding your footing.",
    ],
    [
      "Những điều vững vàng thường được xây qua nhiều lần điều chỉnh.",
      "Lasting things are often built through many adjustments.",
    ],
    [
      "Đi chậm giúp bạn nhận ra những ngã rẽ mình muốn chọn.",
      "A slower pace can help you notice the turns you want to take.",
    ],
    [
      "Sự bền bỉ đôi khi chỉ là trở lại sau một quãng nghỉ.",
      "Sometimes persistence simply means returning after a break.",
    ],
    [
      "Không phải cánh cửa nào cũng mở ngay lần gõ đầu tiên.",
      "Not every door opens at the first knock.",
    ],
    [
      "Một bước vừa sức có thể đưa bạn xa hơn một lần quá sức.",
      "A manageable step may carry you further than one exhausting leap.",
    ],
    [
      "Để hiểu một điều sâu hơn, đôi khi cần sống cùng nó lâu hơn.",
      "Understanding something more deeply sometimes means spending longer with it.",
    ],
    [
      "Ngày mai còn chỗ cho những điều hôm nay chưa trọn.",
      "Tomorrow has room for what remains unfinished today.",
    ],
    [
      "Hãy đo sự thay đổi bằng cả quãng đường, không chỉ một ngày.",
      "Measure change across the journey, not just a single day.",
    ],
    [
      "Bình tĩnh trước điều chưa rõ, bạn có thể tìm hiểu từng phần.",
      "Be patient with what is unclear; you can explore it one part at a time.",
    ],
    [
      "Sự trưởng thành không phải lúc nào cũng tạo ra tiếng động.",
      "Growth does not always make a sound.",
    ],
    [
      "Khi thấy đường còn dài, hãy nhìn lại đôi chân đã đi bao xa.",
      "When the road feels long, notice how far your feet have already carried you.",
    ],
    [
      "Không cần thúc một bông hoa nở sớm hơn mùa của nó.",
      "A flower need not bloom before its season.",
    ],
    [
      "Cho mình thời gian để trở nên vững vàng theo cách riêng.",
      "Give yourself time to become steady in your own way.",
    ],
  ],
  care: [
    [
      "Ăn một bữa tử tế cũng là hoàn thành một điều quan trọng.",
      "Eating a proper meal is accomplishing something important.",
    ],
    [
      "Cơ thể lên tiếng nhỏ; hãy dành thời gian lắng nghe.",
      "Your body speaks quietly; take time to listen.",
    ],
    [
      "Một lời từ chối có thể giữ lại sức cho điều bạn trân trọng.",
      "Saying no can preserve energy for what you value.",
    ],
    [
      "Đừng dành hết sự thông cảm cho người khác mà quên phần của mình.",
      "Leave some of the understanding you give others for yourself.",
    ],
    [
      "Bạn có thể nhờ giúp đỡ trước khi mọi thứ trở nên quá sức.",
      "You can ask for help before everything becomes too much.",
    ],
    [
      "Nghỉ ngơi là một nhu cầu, không phải phần thưởng cho việc kiệt sức.",
      "Rest is a need, not a prize for exhaustion.",
    ],
    [
      "Hãy nói với mình bằng giọng bạn dành cho một người bạn quý.",
      "Speak to yourself as you would to a dear friend.",
    ],
    [
      "Chăm sóc bản thân có thể bắt đầu từ một cốc nước.",
      "Caring for yourself can begin with a glass of water.",
    ],
    ["Bạn được phép cần thêm thời gian.", "You are allowed to need more time."],
    [
      "Giữ một ranh giới rõ ràng để lòng tốt có chỗ bền lâu.",
      "Keep a clear boundary so your kindness has room to last.",
    ],
    [
      "Điều làm bạn mệt cũng đáng được gọi tên.",
      "What tires you deserves to be named.",
    ],
    [
      "Có những lúc, việc cần làm là bước ra ngoài một chút.",
      "Sometimes the next thing to do is step outside for a while.",
    ],
    [
      "Một giấc ngủ đủ có thể là kế hoạch tốt nhất cho tối nay.",
      "Enough sleep may be tonight's best plan.",
    ],
    [
      "Đừng ép mình nở hoa khi điều cần nhất là bén rễ.",
      "Do not demand flowers from yourself when what you need is roots.",
    ],
    [
      "Bạn không cần chứng minh giá trị bằng một lịch trình kín chỗ.",
      "Your worth does not need to be proven by a full schedule.",
    ],
    [
      "Dành một khoảng riêng để nhận ra mình đang cảm thấy gì.",
      "Take a private moment to notice what you are feeling.",
    ],
    [
      "Bớt một điều phải làm có thể thêm một chút sức để sống.",
      "One less obligation can leave a little more energy for living.",
    ],
    [
      "Những giới hạn của bạn cũng xứng đáng được tôn trọng.",
      "Your limits deserve respect, too.",
    ],
    [
      "Một cuộc đi bộ ngắn có thể cho suy nghĩ thêm khoảng trời.",
      "A short walk can give your thoughts a little more sky.",
    ],
    [
      "Chọn điều vừa sức hôm nay là một cách chăm sóc đường dài.",
      "Choosing what you can manage today is a way of caring for the long run.",
    ],
  ],
  gratitude: [
    [
      "Cảm ơn một người đã làm ngày của bạn dễ chịu hơn.",
      "Thank someone who made your day a little easier.",
    ],
    [
      "Có những điều quen thuộc chỉ cần nhìn chậm hơn để thấy quý.",
      "Some familiar things need only a slower look to feel precious.",
    ],
    [
      "Hãy nhớ một việc bạn đã làm được trong tuần này.",
      "Remember one thing you managed to do this week.",
    ],
    [
      "Một bữa cơm có người ngồi cùng là điều đáng giữ trong lòng.",
      "A meal shared with someone is something worth holding close.",
    ],
    [
      "Bạn của hôm qua đã đưa bạn đến được ngày hôm nay.",
      "Your yesterday self brought you as far as today.",
    ],
    [
      "Có người từng kiên nhẫn với bạn; hôm nay hãy trao lại chút kiên nhẫn ấy.",
      "Someone has been patient with you; offer a little of that patience today.",
    ],
    [
      "Một lời hỏi thăm giản dị có thể làm ấm cả buổi chiều.",
      "A simple message of care can warm an entire afternoon.",
    ],
    [
      "Nhận ra điều đủ cũng là một cách làm ngày nhẹ hơn.",
      "Recognising enough can make the day feel lighter.",
    ],
    [
      "Giữ lại một kỷ niệm đẹp từ ngày tưởng như rất bình thường.",
      "Keep a good memory from a day that seemed entirely ordinary.",
    ],
    [
      "Có những món quà mang hình dáng của thời gian được dành cho nhau.",
      "Some gifts take the shape of time spent together.",
    ],
    [
      "Cảm ơn đôi chân đã đưa bạn qua những đoạn đường không dễ.",
      "Thank your feet for carrying you through the difficult stretches.",
    ],
    [
      "Nhìn lại một khó khăn đã qua để nhận ra mình từng mạnh mẽ thế nào.",
      "Look back at a difficulty you passed to notice the strength you already had.",
    ],
    [
      "Một lời cảm ơn được nói ra có thể tìm đến đúng người đang cần.",
      "A thank you spoken aloud may reach someone who needs to hear it.",
    ],
    [
      "Trân trọng hiện tại không ngăn bạn mong một ngày mai khác.",
      "Appreciating the present leaves room to wish for a different tomorrow.",
    ],
    [
      "Điều tốt đẹp nhỏ nhất vẫn là điều tốt đẹp.",
      "The smallest good thing is still a good thing.",
    ],
    [
      "Hôm nay có ai đã lắng nghe bạn? Hãy giữ sự ấm áp ấy thêm một chút.",
      "Who listened to you today? Keep that warmth with you a little longer.",
    ],
    [
      "Một góc nắng trên bàn cũng có thể làm nên một khoảnh khắc đẹp.",
      "A patch of sunlight on the table can make a lovely moment.",
    ],
    [
      "Hãy dành sự chú ý cho điều bạn thường đi ngang qua.",
      "Give some attention to something you usually pass by.",
    ],
    [
      "Những người ở lại cùng ta qua ngày thường cũng đáng được cảm ơn.",
      "The people beside us through ordinary days deserve our thanks.",
    ],
    [
      "Cuối ngày, thử gọi tên một điều bạn muốn nhớ.",
      "At the end of the day, name one thing you want to remember.",
    ],
  ],
  joy: [
    [
      "Dành chỗ cho niềm vui cũng là một phần của kế hoạch.",
      "Making room for joy is part of the plan.",
    ],
    [
      "Một bài hát cũ có thể mở cửa cho một tâm trạng mới.",
      "An old song can open the door to a new mood.",
    ],
    [
      "Bạn được phép vui trước khi mọi việc đều hoàn tất.",
      "You are allowed to feel joy before everything is finished.",
    ],
    [
      "Hãy để một điều dễ thương làm ngày của bạn mềm lại.",
      "Let something lovely soften your day.",
    ],
    [
      "Có những niềm vui chỉ cần một chiếc ghế ngoài hiên.",
      "Some joys need only a chair on the porch.",
    ],
    [
      "Thử một con đường khác để thấy ngày quen bằng đôi mắt mới.",
      "Try a different route and see a familiar day with fresh eyes.",
    ],
    [
      "Một cuộc hẹn với người thương quý cũng đáng được ưu tiên.",
      "Time with someone dear deserves a place among your priorities.",
    ],
    [
      "Niềm vui không cần lớn để trở thành điều đáng nhớ.",
      "Joy need not be grand to become memorable.",
    ],
    [
      "Một trang sách hay có thể là chuyến đi ngắn của buổi tối.",
      "A good page can be the evening's small journey.",
    ],
    [
      "Để ý màu trời hôm nay, có thể nó khác hôm qua một chút.",
      "Notice today's sky; perhaps it is a little different from yesterday's.",
    ],
    [
      "Cuộc sống còn có những điều không cần được đo bằng hiệu suất.",
      "Life holds things that need not be measured by productivity.",
    ],
    [
      "Pha món mình thích, rồi ngồi xuống thưởng thức cho trọn.",
      "Make something you enjoy, then sit down and savour it.",
    ],
    [
      "Cho trí tò mò dẫn bạn đến một điều chưa từng thử.",
      "Let curiosity lead you toward something you have never tried.",
    ],
    [
      "Một tiếng cười giữa ngày bận rộn cũng là khoảng nghỉ.",
      "A laugh in the middle of a busy day is a kind of rest.",
    ],
    [
      "Đôi khi, một buổi tối đáng nhớ bắt đầu bằng việc cất điện thoại.",
      "Sometimes a memorable evening begins by putting the phone away.",
    ],
    [
      "Hãy giữ một sở thích không cần phải giỏi.",
      "Keep a hobby you do not have to be good at.",
    ],
    [
      "Đi tìm một điều đẹp trong khoảng đường từ nhà đến nơi làm.",
      "Look for something beautiful along the way from home to work.",
    ],
    [
      "Chia sẻ một niềm vui nhỏ để có thêm người cùng nhớ.",
      "Share a small joy and give someone else a memory of it.",
    ],
    [
      "Ngày thường có thể chứa một khoảnh khắc bạn sẽ muốn kể lại.",
      "An ordinary day can hold a moment you will want to tell someone about.",
    ],
    [
      "Hãy dành một góc trong ngày cho điều khiến mắt bạn sáng lên.",
      "Leave a corner of the day for something that lights up your eyes.",
    ],
  ],
} as const;

export type QuoteTopic = keyof typeof collections;
/** One note in both languages. */
export type Note = Readonly<{ id: string; vi: string; en: string }>;
export type Quote = Note & Readonly<{ topic: QuoteTopic }>;

export const quotes: readonly Quote[] = Object.entries(collections).flatMap(
  ([topic, entries]) =>
    entries.map(([vi, en], index) => ({
      id: `${topic}-${String(index + 1).padStart(2, "0")}`,
      topic: topic as QuoteTopic,
      vi,
      en,
    })),
);
